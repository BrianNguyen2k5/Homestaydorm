import {
  BadRequestException,
  Controller,
  Get,
  Post,
  Query,
  UseInterceptors,
  UploadedFile,
  UseGuards,
} from '@nestjs/common';
import { SupabaseService } from '../../supabase/supabase.service';
import { StaffGuard } from '../../auth/staff.guard';
import { StaffRoles } from '../../auth/staff-roles.decorator';
import { FileInterceptor } from '@nestjs/platform-express';

@Controller('contracts')
@UseGuards(StaffGuard)
@StaffRoles('sale', 'accounting')
export class PaymentEvidenceController {
  constructor(private readonly supabase: SupabaseService) {}

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  async uploadFile(
    @UploadedFile() file: any,
    @Query('bucket') bucket?: string,
  ) {
    if (!file) {
      throw new BadRequestException('Vui lòng chọn file để tải lên.');
    }
    console.log('Received file details:', {
      originalname: file.originalname,
      size: file.size,
      mimetype: file.mimetype,
      hasBuffer: !!file.buffer,
    });
    try {
      const uploadResult = await this.supabase.uploadFile(
        file,
        bucket || 'minh_chung_thanh_toan',
      );
      return uploadResult;
    } catch (error: any) {
      console.error('Supabase upload error details:', error);
      throw new BadRequestException(`Lỗi Supabase upload: ${error.message}`);
    }
  }

  @StaffRoles('staff')
  @Get('buckets')
  async listBuckets() {
    const { data, error } = await this.supabase.client.storage.listBuckets();
    if (error) {
      throw new BadRequestException(
        `Không thể lấy danh sách buckets: ${error.message}`,
      );
    }
    return data;
  }
}
