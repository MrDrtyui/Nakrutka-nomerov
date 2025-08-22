import { Controller, Get } from '@nestjs/common';
import { MetrikiService } from './metriki.service';

@Controller('metrics')
export class MetrikiController {
  constructor(private readonly metrikiService: MetrikiService) {}

  @Get('phone-status')
  async getPhoneStatus() {
    return this.metrikiService.getPhoneStatusMetrics();
  }
}
