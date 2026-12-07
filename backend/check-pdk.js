const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

const envPath = path.resolve(__dirname, '.env.local');
if (fs.existsSync(envPath)) {
  const envConfig = fs.readFileSync(envPath, 'utf8');
  envConfig.split('\n').forEach(line => {
    const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
    if (match) {
      const key = match[1];
      let value = match[2] || '';
      if (value.startsWith('"') && value.endsWith('"')) {
        value = value.substring(1, value.length - 1);
      }
      process.env[key] = value;
    }
  });
}

async function run() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
  });

  try {
    const queries = [
      { table: 'PhieuTraPhong', col: 'MaPhieuTP' },
      { table: 'BangDoiSoat', col: 'MaDoiSoat' },
      { table: 'BienBanBanGiao', col: 'MaBienBan' },
      { table: 'BaoCaoHuyLapHopDong', col: 'MaPhieuHuy' },
      { table: 'BienBanTraPhong', col: 'MaBienBanTP' }
    ];

    for (const q of queries) {
      const res = await pool.query(`
        SELECT column_name, data_type, column_default 
        FROM information_schema.columns 
        WHERE table_name = '${q.table}' AND column_name = '${q.col}'
      `);
      console.log(`${q.table}.${q.col}:`, res.rows[0]);
    }
  } catch (err) {
    console.error('Error:', err);
  } finally {
    await pool.end();
  }
}

run();
