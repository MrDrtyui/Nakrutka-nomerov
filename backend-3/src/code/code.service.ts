import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class CodeService {
  constructor(private readonly prisma: PrismaService) {}

  async getCode(id: number) {
    try {
      const code = await this.prisma.phoneNumber.findFirst({
        where: {
          id: id,
        },
      });

      console.log(id);

      console.log(code);

      return code?.code;
    } catch (error) {
      console.error(error);
      throw new Error();
    }
  }
}
