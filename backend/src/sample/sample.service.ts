import { Injectable, Logger } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class SampleService {
  private readonly logger = new Logger(SampleService.name);

  // Inject the global DatabaseService to execute raw SQL queries
  constructor(private readonly databaseService: DatabaseService) {}

  getDemoInfo() {
    return {
      message: 'Welcome to the structured Sample integration endpoint!',
      usage: 'GET /sample/demo?table=NguoiDung',
      clientReady: true,
      rawSqlExample: `
        // How to query a table using DatabaseService in NestJS:
        const result = await this.databaseService.query(
          \`SELECT MaND, HoTen, Email FROM NguoiDung WHERE MaND = $1\`,
          [userId]
        );
        const users = result.rows;

        // How to execute transactions:
        await this.databaseService.transaction(async (client) => {
          await client.query(\`UPDATE NguoiDung SET TrangThai = $1 WHERE MaND = $2\`, ['Hoạt động', userId]);
        });
      `,
    };
  }

  async getTableData(tableName: string) {
    this.logger.log(`Querying table: ${tableName}`);

    // Basic regex sanitization for table name since table name cannot be parameterized
    const cleanTableName = tableName.replace(/[^a-zA-Z0-9_]/g, '');

    try {
      const result = await this.databaseService.query(
        `SELECT * FROM ${cleanTableName} LIMIT 10`,
      );
      return { data: result.rows, error: null };
    } catch (error: any) {
      this.logger.error(
        `Error querying table ${cleanTableName}: ${error.message}`,
      );
      return { data: null, error };
    }
  }
}
