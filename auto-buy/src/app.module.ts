import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AutoBuyModule } from './auto-buy/auto-buy.module';
import { PrismaService } from './prisma/prisma.service';
import { WebhooksModule } from './webhooks/webhooks.module';
import { NomerModule } from './nomer/nomer.module';
import { CodeModule } from './code/code.module';
import { MetrikiModule } from './metriki/metriki.module';

@Module({
  imports: [AutoBuyModule, WebhooksModule, NomerModule, CodeModule, MetrikiModule],
  controllers: [AppController],
  providers: [AppService, PrismaService],
})
export class AppModule {}
