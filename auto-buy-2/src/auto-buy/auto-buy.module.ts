import { Module } from '@nestjs/common';
import { AutoBuyService } from './auto-buy.service';
import { AutoBuyController } from './auto-buy.controller';
import { PrismaService } from 'src/prisma/prisma.service';

@Module({
  controllers: [AutoBuyController],
  providers: [AutoBuyService, PrismaService],
})
export class AutoBuyModule {}
