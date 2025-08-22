import { Module } from '@nestjs/common';
import { WebhooksService } from './webhooks.service';
import { SmsActivateController } from './webhooks.controller';
import { PrismaService } from 'src/prisma/prisma.service';

@Module({
  controllers: [SmsActivateController],
  providers: [WebhooksService, PrismaService],
})
export class WebhooksModule {}
