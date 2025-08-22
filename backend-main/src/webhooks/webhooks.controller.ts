import {
  Controller,
  Post,
  Body,
  Req,
  ForbiddenException,
  Res,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { Status } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';

interface SmsWebhookBody {
  activationId: number;
  text: string;
}

@Controller('webhook')
export class SmsActivateController {
  constructor(private readonly prisma: PrismaService) {}

  private readonly allowedIps = [
    '188.42.218.183',
    '142.91.156.119',
    '2.133.130.122',
  ];

  @Post('sms')
  async handleSms(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: SmsWebhookBody,
  ) {
    const ip = this.getRequestIp(req);

    if (!ip || !this.isIpAllowed(ip)) {
      console.warn('❌ Блокирован IP:', ip);
      throw new ForbiddenException('IP not allowed');
    }

    const { activationId, text } = body;

    const codeMatch = text?.match(/\b\d{4,6}\b/);
    const code = codeMatch?.[0];

    if (!activationId || !code) {
      console.warn('❌ Нет кода или activationId:', body);
      return res.status(400).send('Missing data');
    }

    await this.prisma.phoneNumber.updateMany({
      where: {
        activationId: String(activationId),
        status: Status.PENDING,
      },
      data: {
        code: code,
        status: Status.SUCCESS,
      },
    });

    console.log(`✅ Сохранён код ${code} для активации ${activationId}`);

    return res.status(200).send('ok');
  }

  private isIpAllowed(ip: string): boolean {
    return this.allowedIps.some((allowed) => ip.includes(allowed));
  }

  private getRequestIp(req: Request): string | undefined {
    return (
      req.headers['x-forwarded-for']?.toString().split(',')[0].trim() ||
      req.socket.remoteAddress ||
      undefined
    );
  }
}
