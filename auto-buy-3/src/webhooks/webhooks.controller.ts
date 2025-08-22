import { Controller, Get } from '@nestjs/common';
import { GrizzlyPollingServic } from './webhooks.service';

@Controller('grizzly')
export class GrizzlyPollingController {
  constructor(private readonly pollingService: GrizzlyPollingServic) {}

  @Get('poll')
  async manuallyTriggerPolling() {
    await this.pollingService.checkPendingActivations();
    return {
      message: '🟢 Поллинг завершён',
    };
  }
}
