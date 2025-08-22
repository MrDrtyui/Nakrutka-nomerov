import { Module } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { GrizzlyPollingController } from './webhooks.controller';
import { SmsManPollingService } from './webhooks.service';

@Module({
  controllers: [GrizzlyPollingController],
  providers: [SmsManPollingService, PrismaService],
})
export class GrizzlyPollingModule {}
