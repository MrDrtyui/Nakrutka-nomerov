import { Module } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { GrizzlyPollingController } from './webhooks.controller';
import { GrizzlyPollingServic } from './webhooks.service';

@Module({
  controllers: [GrizzlyPollingController],
  providers: [GrizzlyPollingServic, PrismaService],
})
export class GrizzlyPollingModule {}
