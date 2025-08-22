import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import { PrismaService } from 'src/prisma/prisma.service';
import { Status } from '@prisma/client';

interface SmsManControlSmsResponse {
  request_id: number;
  country_id: number;
  application_id: number;
  number: string;
  sms_code?: string;
  error_code?: string;
  error_msg?: string;
}

@Injectable()
export class SmsManPollingService {
  private readonly logger = new Logger(SmsManPollingService.name);
  private readonly token = 'kp-H9Q-6mVfhc9Qa17YMmdxzwr9f-jmK';
  private readonly baseUrl = 'https://api.sms-man.com/control';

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
        const response = await axios.get<SmsManControlSmsResponse>(
          `${this.baseUrl}/get-sms`,
          {
            params: {
              token: this.token,
              request_id: activationId,
            },
          },
        );

        const smsData = response.data;

        if (smsData.sms_code) {
          await this.prisma.phoneNumber.update({
            where: { id: number.id },
            data: {
              code: smsData.sms_code,
              status: Status.SUCCESS,
            },
          });

          this.logger.log(
            `✅ Код ${smsData.sms_code} сохранён для активации ${activationId}`,
          );
        } else if (smsData.error_code === 'wait_sms') {
          this.logger.debug(`⏳ Ждём SMS для ${activationId}`);
        } else {
          this.logger.warn(
            `⚠️ Неожиданный ответ для ${activationId}: ${JSON.stringify(smsData)}`,
          );
        }
      } catch (error) {
        this.logger.error(
          `❌ Ошибка при получении SMS для активации ${activationId}`,
          error,
        );
      }

      await new Promise((resolve) => setTimeout(resolve, 1000));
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
      const response = await axios.get<SmsManControlSmsResponse>(
        `${this.baseUrl}/get-sms`,
        {
          params: {
            token: this.token,
            request_id: activationId,
          },
        },
      );

      const smsData = response.data;

      if (smsData.sms_code) {
        await this.prisma.phoneNumber.update({
          where: { id: record.id },
          data: {
            code: smsData.sms_code,
            status: Status.SUCCESS,
          },
        });

        return smsData.sms_code;
      } else if (smsData.error_code === 'wait_sms') {
        this.logger.debug(`⏳ Ждём SMS для ${activationId}`);
        return null;
      } else {
        this.logger.warn(`⚠️ Неожиданный ответ: ${JSON.stringify(smsData)}`);
        return null;
      }
    } catch (error) {
      this.logger.error(
        `❌ Ошибка при проверке SMS для ${activationId}`,
        error,
      );
      return null;
    }
  }
}
