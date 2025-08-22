import { Controller, Post } from '@nestjs/common';
import { AutoBuyService } from './auto-buy.service';

@Controller('autobuy')
export class AutoBuyController {
  constructor(private readonly autoBuyService: AutoBuyService) {}

  @Post()
  async startAutoBuy() {
    return await this.autoBuyService.autoBuy();
  }
}
