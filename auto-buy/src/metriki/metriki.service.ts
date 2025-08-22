import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class MetrikiService {
  constructor(private readonly prisma: PrismaService) {}

  async getPhoneStatusMetrics() {
    const result = await this.prisma.phoneNumber.groupBy({
      by: ['status'],
      _count: {
        status: true,
      },
    });

    return result.map((r) => ({
      status: r.status,
      count: r._count.status,
    }));
  }
}
