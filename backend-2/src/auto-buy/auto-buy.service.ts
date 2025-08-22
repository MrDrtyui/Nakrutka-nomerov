import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class AutoBuyService {
  private readonly logger = new Logger(AutoBuyService.name);
  private readonly apiKey = 'e61ec3b08a7cfa21db5973ebc55af88d';
  private readonly baseUrl = 'https://api.grizzlysms.com/stubs/handler_api.php';
  private readonly service = 'ot'; // Укажи нужный код сервиса
  private readonly country = 2; // Казахстан
  private readonly minPrice = 1; // Минимальная цена для покупки

  constructor(private readonly prisma: PrismaService) {}

  async autoBuy() {
    try {
      // Шаг 1. Получаем баланс
      const balanceRes = await axios.get<string>(this.baseUrl, {
        params: {
          api_key: this.apiKey,
          action: 'getBalance',
        },
      });

      const balanceStr = balanceRes.data;

      if (!balanceStr.startsWith('ACCESS_BALANCE:')) {
        this.logger.error(`Ошибка получения баланса: ${balanceStr}`);
        return;
      }

      const balance = parseFloat(balanceStr.split(':')[1]);
      const maxToBuy = Math.floor(balance / this.minPrice);

      this.logger.log(
        `💰 Баланс: ${balance}, номеров можно купить: ${maxToBuy}`,
      );

      // Шаг 2. Цикл покупки (пока 1 раз для отладки)
      for (let i = 0; i < 50; i++) {
        const numberRes = await axios.get<string>(this.baseUrl, {
          params: {
            api_key: this.apiKey,
            action: 'getNumber',
            service: this.service,
            country: this.country,
            maxPrice: 14,
          },
        });

        const response = numberRes.data;

        if (response.startsWith('ACCESS_NUMBER:')) {
          const [, activationId, phoneNumber] = response.split(':');

          // Сохраняем в БД
          await this.prisma.phoneNumber.create({
            data: {
              activationId,
              number: phoneNumber,
            },
          });

          this.logger.log(
            `✅ Куплен номер ${phoneNumber} (ID: ${activationId})`,
          );
        } else {
          this.logger.warn(`❌ Ошибка при покупке: ${response}`);

          // Обработка ошибок
          if (
            response.includes('NO_NUMBERS') ||
            response.includes('ORDER_ALREADY_EXISTS') ||
            response.includes('продажа запрещена')
          ) {
            break; // Прерываем цикл
          }

          continue;
        }

        await new Promise((r) => setTimeout(r, 1000)); // задержка
      }

      this.logger.log('🟢 Закупка завершена');
    } catch (error) {
      this.logger.error('Ошибка в autoBuy()', error);
    }
  }
}
