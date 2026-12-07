import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

@Injectable()
export class SupabaseService {
  private readonly logger = new Logger(SupabaseService.name);
  private supabaseClient: SupabaseClient;

  constructor(private configService: ConfigService) {
    const supabaseUrl = this.configService.get<string>('SUPABASE_URL'); // lấy trong env.local
    const supabaseKey = this.configService.get<string>('SUPABASE_KEY'); // lấy trong env.local

    if (!supabaseUrl || !supabaseKey) {
      this.logger.error(
        'Supabase URL or Key is missing from environment variables',
      );
      throw new Error('Supabase credentials are not configured.');
    }

    this.supabaseClient = createClient(supabaseUrl, supabaseKey);
    this.logger.log('Supabase client initialized successfully');
  }

  get client(): SupabaseClient {
    return this.supabaseClient;
  }

  async uploadFile(file: any, bucket: string = 'banking_bills'): Promise<{ publicUrl: string; filePath: string }> {
    const fileExt = file.originalname.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
    const filePath = `public/${fileName}`;

    this.logger.log(`Uploading file ${file.originalname} to bucket ${bucket} as ${filePath}`);

    const { data, error } = await this.supabaseClient.storage
      .from(bucket)
      .upload(filePath, file.buffer, {
        contentType: file.mimetype,
        upsert: true,
      });

    if (error) {
      this.logger.error(`Failed to upload to bucket ${bucket}: ${error.message}`);
      throw new Error(`Upload to Supabase bucket "${bucket}" failed: ${error.message}`);
    }

    const { data: publicUrlData } = this.supabaseClient.storage
      .from(bucket)
      .getPublicUrl(filePath);

    if (!publicUrlData || !publicUrlData.publicUrl) {
      throw new Error('Failed to get public URL for uploaded file.');
    }

    return { publicUrl: publicUrlData.publicUrl, filePath };
  }

  getPublicUrl(filePath: string, bucket: string = 'minh_chung_thanh_toan'): string {
    const { data } = this.supabaseClient.storage
      .from(bucket)
      .getPublicUrl(filePath);
    return data?.publicUrl || '';
  }
}
