import { Injectable } from '@nestjs/common';
import { Status } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class NomerService {
  constructor(private readonly prisma: PrismaService) {}

  async getNumber() {
    try {
      const number = await this.prisma.phoneNumber.findFirst({
        where: {
          status: Status.OPEN,
        },
      });

      if (!number) {
        console.warn('NOMERA ZAKONCHILIS BLUA');
      }

      await this.prisma.phoneNumber.update({
        where: {
          id: number?.id,
        },
        data: {
          status: Status.PENDING,
        },
      });

      return number;
    } catch {
      throw new Error('Failed');
    }
  }

  async setPass(id: number, pass: string) {
    try {
      const passUpdate = await this.prisma.phoneNumber.update({
        where: {
          id: id,
        },
        data: {
          password: pass,
        },
      });

      console.log(`Pass for number ${id} set ${passUpdate.password}`);

      return true;
    } catch {
      return false;
    }
  }

  async setClosed(id: number) {
    try {
      const nomerClose = await this.prisma.phoneNumber.update({
        where: {
          id: id,
        },
        data: {
          status: Status.CLOSED,
        },
      });

      console.log(nomerClose);

      return true;
    } catch {
      return false;
    }
  }
}
