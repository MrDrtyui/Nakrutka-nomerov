import { Body, Controller, Get, Post } from '@nestjs/common';
import { NomerService } from './nomer.service';

@Controller('nomer')
export class NomerController {
  constructor(private readonly nomerService: NomerService) {}

  @Get()
  async getNumber() {
    try {
      const number = await this.nomerService.getNumber();
      return number;
    } catch {
      return {
        error: 'Failed',
      };
    }
  }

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

  @Post('setpass')
  async setPass(@Body() body: { id: number; pass: string }) {
    const { id, pass } = body;

    const result = await this.nomerService.setPass(id, pass);

    if (result) {
      return {
        succes: true,
        message: 'Pass set',
      };
    } else {
      return {
        succes: false,
        error: 'Failed',
      };
    }
  }
}
