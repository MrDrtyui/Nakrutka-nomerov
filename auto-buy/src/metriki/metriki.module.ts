import { Module } from '@nestjs/common';
import { MetrikiService } from './metriki.service';
import { MetrikiController } from './metriki.controller';
import { PrismaService } from 'src/prisma/prisma.service';

@Module({
  controllers: [MetrikiController],
  providers: [MetrikiService, PrismaService],
})
export class MetrikiModule {}
