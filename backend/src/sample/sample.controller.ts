import {
  Controller,
  Get,
  Query,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { SampleService } from './sample.service';

@Controller('sample')
export class SampleController {
  // Controller only injects SampleService and handles incoming requests
  constructor(private readonly sampleService: SampleService) {}

  @Get('demo')
  async getDemoData(@Query('table') tableName: string) {
    if (!tableName) {
      return this.sampleService.getDemoInfo();
    }

    const { data, error } = await this.sampleService.getTableData(tableName);

    if (error) {
      throw new HttpException(
        {
          status: HttpStatus.BAD_REQUEST,
          error: error.message,
          hint: error.hint,
          details: error.details,
        },
        HttpStatus.BAD_REQUEST,
      );
    }

    return {
      table: tableName,
      count: data?.length || 0,
      data,
    };
  }
}
