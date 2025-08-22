import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import axios from 'axios';
import { Status } from '@prisma/client';

@Injectable()
export class GrizzlyPollingServic {
  private readonly logger = new Logger(GrizzlyPollingServic.name);
  private readonly apiKey = 'e61ec3b08a7cfa21db5973ebc55af88d';
  private readonly baseUrl = 'https://api.grizzlysms.com/stubs/handler_api.php';

  constructor(private readonly prisma: PrismaService) {}

  async checkPendingActivations() {
    const pendingNumbers = await this.prisma.phoneNumber.findMany({
      where: {
        status: Status.PENDING,
      },
    });

    for (const number of pendingNumbers) {
      const activationId = number.activationId;

      try {
        const response = await axios.get<string>(this.baseUrl, {
          params: {
            api_key: this.apiKey,
            action: 'getStatus',
            id: activationId,
          },
        });

        const res = response.data;

        if (res.startsWith('STATUS_OK:')) {
          const text = res.split(':')[1]; // Текст после STATUS_OK:
          const match = text.match(/\b\d{4,6}\b/); // Ищем код из 4-6 цифр
          const code = match?.[0];

          if (!code) {
            this.logger.warn(`⚠️ Не удалось извлечь код из текста: ${text}`);
            continue;
          }

          await this.prisma.phoneNumber.update({
            where: { id: number.id },
            data: {
              code,
              status: Status.SUCCESS,
            },
          });

          this.logger.log(
            `✅ Код ${code} сохранён для активации ${activationId}`,
          );
        } else {
          this.logger.debug(`⏳ Статус для ${activationId}: ${res}`);
        }
      } catch (error) {
        this.logger.error(
          `❌ Ошибка при проверке активации ${activationId}`,
          error,
        );
      }

      await new Promise((resolve) => setTimeout(resolve, 1000)); // анти-спам
    }
  }

  async checkSingleActivation(internalId: number) {
    const record = await this.prisma.phoneNumber.findUnique({
      where: { id: internalId },
    });

    if (!record) {
      this.logger.warn(`📛 Не найдена запись с ID: ${internalId}`);
      return null;
    }

    const activationId = record.activationId;

    try {
      const response = await axios.get<string>(this.baseUrl, {
        params: {
          api_key: this.apiKey,
          action: 'getStatus',
          id: activationId,
        },
      });

      const res = response.data;

      if (res.startsWith('STATUS_OK:')) {
        const text = res.split(':')[1];
        const match = text.match(/\b\d{4,6}\b/);
        const code = match?.[0];

        if (code) {
          await this.prisma.phoneNumber.update({
            where: { id: record.id },
            data: {
              code,
              status: Status.SUCCESS,
            },
          });

          return code;
        }
      }

      return null;
    } catch (error) {
      this.logger.error(
        `❌ Ошибка при получении статуса для ${activationId}`,
        error,
      );
      return null;
    }
  }
}
