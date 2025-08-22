import { Injectable } from '@nestjs/common';
import axios from 'axios';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class AutoBuyService {
  private readonly apiKey: string = '48813f6295504159f78709574c55523e';
  private readonly baseUrl =
    'https://api.sms-activate.ae/stubs/handler_api.php';
  private readonly service = 'ot'; // укажи нужный сервис
  private readonly country = 2; // Казахстан
  private readonly minPrice = 0.2; // поставь актуальную минимальную цену

  constructor(private readonly prisma: PrismaService) {}

  async autoBuy() {
    try {
      const balanceRes = await axios.get<string>(
        'https://api.sms-activate.ae/stubs/handler_api.php',
        {
          params: {
            api_key: this.apiKey,
            action: 'getBalance',
          },
        },
      );

      const balanceStr = balanceRes.data;
      const balance = parseFloat(balanceStr.split(':')[1]);

      const maxToBuy = Math.floor(balance / this.minPrice);
      console.log(`🔁 Планируется купить: ${maxToBuy} номеров`);

      let iterations = 0;

      for (let i = 0; i < maxToBuy; ) {
        iterations++;
        const orderId = `my-app-${Date.now()}-${i}`;
        const response = await axios.get<string>(this.baseUrl, {
          params: {
            api_key: this.apiKey,
            action: 'getNumberV2',
            service: this.service,
            country: this.country,
            orderId,
          },
        });
        if (typeof response.data === 'string') {
          console.error(`❌ Ошибка при покупке: ${response.data}`);
          if (
            response.data.includes('NO_NUMBERS') ||
            response.data.includes('ORDER_ALREADY_EXISTS')
          )
            continue;
          continue;
        }

        console.log(iterations);

        const { activationId, phoneNumber } = response.data as {
          activationId: number;
          phoneNumber: string;
          activationCost: number;
          activationTime: string;
          activationOperator: string;
        };

        await this.prisma.phoneNumber.create({
          data: {
            activationId: activationId.toString(),
            number: phoneNumber,
          },
        });

        await new Promise((r) => setTimeout(r, 1000));
      }

      console.log('🟢 Закупка завершена');
    } catch (error) {
      console.error(error);
    }
  }
}
