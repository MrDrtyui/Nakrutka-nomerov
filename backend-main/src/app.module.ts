import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AutoBuyModule } from './auto-buy/auto-buy.module';
import { PrismaService } from './prisma/prisma.service';
import { WebhooksModule } from './webhooks/webhooks.module';
import { NomerModule } from './nomer/nomer.module';
import { CodeModule } from './code/code.module';
import { RootController } from './close/close.controller';
import { NomerController } from './nomer/nomer.controller';
import { NomerService } from './nomer/nomer.service';

@Module({
  imports: [AutoBuyModule, WebhooksModule, NomerModule, CodeModule],
  controllers: [AppController, RootController, NomerController],
  providers: [AppService, PrismaService, NomerService],
})
export class AppModule {}
