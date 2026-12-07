const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

const envPath = path.resolve(__dirname, '.env.local');
if (fs.existsSync(envPath)) {
  const envConfig = fs.readFileSync(envPath, 'utf8');
  envConfig.split('\n').forEach(line => {
    const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?$/);
    if (match) {
      process.env[match[1]] = (match[2] || '').replace(/^"|"$/g, '');
    }
  });
}

async function run() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
  });

  try {
    // Xem TẤT CẢ phiếu cọc gần nhất, kèm AnhBill
    const res = await pool.query(`
      SELECT "MaPhieuDC", "TrangThai", "PhuongThucThanhToan", "AnhBill" 
      FROM "PhieuDatCoc" 
      ORDER BY "MaPhieuDC" DESC 
      LIMIT 10
    `);
    console.log('=== ALL RECENT DEPOSITS ===');
    res.rows.forEach(r => {
      console.log(`  ${r.MaPhieuDC} | TrangThai: ${r.TrangThai} | PTTT: ${r.PhuongThucThanhToan} | AnhBill: [${r.AnhBill || 'NULL'}]`);
    });

    // Đặc biệt xem phiếu "Chờ duyệt" (Manager nhìn thấy tab này)
    const pending = res.rows.filter(r => r.TrangThai === 'Chờ duyệt');
    console.log('\n=== "Chờ duyệt" (Manager sees these) ===');
    if (pending.length === 0) {
      console.log('  (Không có phiếu nào đang Chờ duyệt)');
    } else {
      pending.forEach(r => {
        console.log(`  ${r.MaPhieuDC} | AnhBill: [${r.AnhBill || 'NULL'}]`);
      });
    }
  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    await pool.end();
  }
}

run();
