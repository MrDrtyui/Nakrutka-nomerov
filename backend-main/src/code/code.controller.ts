import { Body, Controller, Post } from '@nestjs/common';
import { CodeService } from './code.service';

@Controller('code')
export class CodeController {
  constructor(private readonly codeService: CodeService) {}

  @Post()
  async getCode(@Body() id: { id: number }) {
    return await this.codeService.getCode(id.id);
  }
}
