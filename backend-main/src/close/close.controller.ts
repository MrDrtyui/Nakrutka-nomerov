import { Body, Controller, Post } from '@nestjs/common';
import { NomerService } from '../nomer/nomer.service';

@Controller()
export class RootController {
  constructor(private readonly nomerService: NomerService) {}

  @Post('close')
  async setClosed(@Body() body: { id: number }) {
    const { id } = body;

    const result = await this.nomerService.setClosed(id);

    if (result) {
      return {
        succes: true,
      };
    }

    return {
      succes: false,
    };
  }
}
