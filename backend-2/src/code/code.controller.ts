import { Body, Controller, Post } from '@nestjs/common';
import { GrizzlyPollingServic } from 'src/webhooks/webhooks.service';

@Controller('code')
export class CodeController {
  constructor(private readonly grizzly: GrizzlyPollingServic) {}

  @Post()
  async getCode(@Body() id: { id: number }) {
    return await this.grizzly.checkSingleActivation(id.id);
  }
}
