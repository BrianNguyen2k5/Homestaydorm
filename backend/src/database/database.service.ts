import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Pool } from 'pg';
import * as fs from 'fs';
import * as path from 'path';

export interface TransactionClient {
  query<T = any>(
    text: string,
    params?: unknown[],
  ): Promise<{ rows: T[]; rowCount: number }>;
}

@Injectable()
export class DatabaseService implements OnModuleDestroy {
  private readonly logger = new Logger(DatabaseService.name);
  private pgPool: Pool | null = null;
  isPostgres = false;

  constructor(private readonly configService: ConfigService) {
    this.initializeDatabase();
  }

  private getSchemaPath() {
    return path.resolve(__dirname, '../../../database/init/001_schema.sql');
  }

  private initializeDatabase() {
    const databaseUrl = this.configService.get<string>('DATABASE_URL');

    if (!databaseUrl) {
      this.logger.error('DATABASE_URL is not configured.');
      return;
    }

    this.logger.log('Attempting to initialize PostgreSQL connection...');
    this.pgPool = new Pool({
      connectionString: databaseUrl,
      ssl: { rejectUnauthorized: false },
    });

    this.pgPool.on('error', (err) => {
      this.logger.error('Unexpected error on idle client or connection pool:', err);
    });

    this.pgPool.query('SELECT 1', (err) => {
      if (err) {
        this.logger.error(`PostgreSQL test query failed: ${err.message}.`);
      } else {
        this.isPostgres = true;
        this.logger.log(
          'PostgreSQL database connected and verified successfully!',
        );
        this.initializePgSchema();
      }
    });
  }

  private initializePgSchema() {
    const schemaPath = this.getSchemaPath();
    if (!fs.existsSync(schemaPath) || !this.pgPool) {
      return;
    }

    this.pgPool.query(
      `SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public'
      );`,
      (err, res) => {
        if (err) {
          this.logger.error('Failed to check if PostgreSQL tables exist:', err);
          return;
        }

        const exists = res.rows[0]?.exists === true;
        if (exists) {
          return;
        }

        this.logger.log('Initializing PostgreSQL database schema...');
        const sql = fs.readFileSync(schemaPath, 'utf8');
        this.pgPool.query(sql, (pgErr) => {
          if (pgErr) {
            this.logger.error('Failed to initialize PostgreSQL schema:', pgErr);
          } else {
            this.logger.log(
              'PostgreSQL database schema initialized successfully.',
            );
          }
        });
      },
    );
  }

  async generateNextPaddedId(
    prefix: string,
    tableName: string,
    columnName: string,
    client?: TransactionClient,
  ): Promise<string> {
    const queryRunner = client || this;
    const result = await queryRunner.query(
      `SELECT "${columnName}" AS id FROM "${tableName}" WHERE "${columnName}" LIKE $1 ORDER BY LENGTH("${columnName}") DESC, "${columnName}" DESC LIMIT 1`,
      [`${prefix}\\_%`],
    );
    if (result.rows.length === 0) {
      return `${prefix}_001`;
    }
    const maxId = result.rows[0].id;
    const suffixStr = maxId.substring(prefix.length + 1);
    const num = parseInt(suffixStr, 10);
    const nextNum = isNaN(num) ? 1 : num + 1;
    return `${prefix}_${String(nextNum).padStart(3, '0')}`;
  }

  async query<T = any>(
    text: string,
    params: unknown[] = [],
  ): Promise<{ rows: T[]; rowCount: number }> {
    if (!this.pgPool) {
      throw new Error('PostgreSQL pool is not initialized.');
    }

    let pgText = text;
    // Convert group_concat to PostgreSQL string_agg
    pgText = pgText.replace(/group_concat\((.*?)\)/gi, "string_agg($1, ',')");

    try {
      const res = await this.pgPool.query(pgText, params);

      // Post-process rows
      res.rows.forEach((row: any) => {
        if (row && typeof row.members === 'string') {
          try {
            row.members = JSON.parse(row.members);
          } catch {
            row.members = [];
          }
        }
      });

      return { rows: res.rows as T[], rowCount: res.rowCount ?? 0 };
    } catch (error) {
      this.logger.error(
        `PostgreSQL Query Error: ${text} params: ${JSON.stringify(params)}`,
        error,
      );
      throw error;
    }
  }

  // Chạy giao dịch có BEGIN ... COMMIT hoặc ROLLBACK nếu lỗi.
  async transaction<T>(
    callback: (client: TransactionClient) => Promise<T>,
  ): Promise<T> {
    if (!this.pgPool) {
      throw new Error('PostgreSQL pool is not initialized.');
    }

    const client = await this.pgPool.connect();
    try {
      await client.query('BEGIN');
      const result = await callback(client);
      await client.query('COMMIT');
      return result;
    } catch (error) {
      try {
        await client.query('ROLLBACK');
      } catch (rollbackErr) {
        // ignore
      }
      throw error;
    } finally {
      client.release();
    }
  }

  onModuleDestroy() {
    if (this.pgPool) {
      void this.pgPool.end();
    }
  }
}
