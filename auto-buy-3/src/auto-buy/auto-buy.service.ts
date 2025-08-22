import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import { PrismaService } from 'src/prisma/prisma.service';

interface SmsManControlResponse {
  request_id: number;
  country_id: number;
  application_id: number;
  number: string;
}

@Injectable()
export class AutoBuyService {
  private readonly logger = new Logger(AutoBuyService.name);
  private readonly token = 'kp-H9Q-6mVfhc9Qa17YMmdxzwr9f-jmK'; // Токен SMS-Man
  private readonly baseUrl = 'https://api.sms-man.com/control';
  private readonly countryId = 2; // Казахстан
  private readonly applicationId = 480; // Пример: Telegram

  constructor(private readonly prisma: PrismaService) {}

  async autoBuy(count = 10) {
    this.logger.log(`🚀 Закупка ${count} номеров...`);

    for (let i = 0; i < count; i++) {
      try {
        const numberRes = await axios.get<SmsManControlResponse>(
          `${this.baseUrl}/get-number`,
          {
            params: {
              token: this.token,
              country_id: this.countryId,
              application_id: this.applicationId,
            },
          },
        );

        const data = numberRes.data;

        if (data?.number && data?.request_id) {
          const phoneNumber = data.number;
          const activationId = data.request_id;

          await this.prisma.phoneNumber.create({
            data: {
              activationId: String(activationId),
              number: phoneNumber,
            },
          });

          this.logger.log(
            `✅ ${i + 1}/${count} Куплен номер ${phoneNumber} (ID: ${activationId})`,
          );
        } else {
          this.logger.warn(
            `❌ Ошибка при покупке номера: ${JSON.stringify(data)}`,
          );
        }
      } catch (error) {
        this.logger.error(
          `❌ Ошибка при покупке номера на итерации ${i + 1}`,
          error,
        );
      }

      // Задержка между запросами 2 секунды
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }

    this.logger.log(`🟢 Закупка завершена`);
  }
}
