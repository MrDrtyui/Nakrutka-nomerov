import { Body, Controller, Post } from '@nestjs/common';
import { SmsManPollingService } from 'src/webhooks/webhooks.service';

@Controller('code')
export class CodeController {
  constructor(private readonly smsMan: SmsManPollingService) {}

  @Post()
  async getCode(@Body() id: { id: number }) {
    return await this.smsMan.checkSingleActivation(id.id);
  }
}
