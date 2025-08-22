import { Module } from '@nestjs/common';
import { NomerService } from './nomer.service';
import { NomerController } from './nomer.controller';
import { PrismaService } from 'src/prisma/prisma.service';

@Module({
  controllers: [NomerController],
  providers: [NomerService, PrismaService],
})
export class NomerModule {}
