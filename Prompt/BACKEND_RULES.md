# IMPORTANT

- Configure `backend/.env.local` from `backend/.env.example` and follow the root README for local setup.
- The backend uses `pg` for PostgreSQL and Supabase Storage for payment evidence.

# Backend Coding Rules & Database Integration Guidelines

This document serves as the source of truth for all AI Agents, Copilots, and developers writing or modifying the backend code in this repository. You **must** follow these guidelines strictly.

---

## 1. ⚠️ DATABASE SCHEMA COMPLIANCE (CRITICAL)

Before writing, modifying, or reviewing any SQL queries:

1. **Always read the database schema definition file:** [DB_SCHEMA.md](It is in the same folder as this readme file, specifically at `root/Prompt/DB_SCHEMA.md`).
2. **Do not guess or assume column names.** The schema uses specific casing (e.g., PascalCase mixed with acronyms like `MaNoiQuy`, `TenNoiQuy`, `MaND`, `LoaiND`, `MaKH`, `SoDienThoai`).
3. Note that PostgreSQL is case-insensitive for table and column names unless they are double-quoted. However, in our codebase, always reference tables and columns **exactly** as defined in `DB_SCHEMA.md`. For example:
   - Table name: `NoiQuy` (not `noi_quy` or `noiquy`)
   - Table name: `NguoiDung` (not `nguoi_dung` or `nguoidung`)
   - Column name: `MaNoiQuy` (not `ma_noi_quy` or `manoiquy`)
   - Column name: `SoDienThoai` (not `so_dien_thoai` or `sodienthoai`)

If you see existing code using wrong column names (e.g., snake_case `ma_nd`, `ho_ten`), **you must refactor and correct them** to match the schema defined in `DB_SCHEMA.md`.

---

## 2. DATABASE SERVICE & QUERYING CONVENTIONS

### 2.1 Use `DatabaseService` (Not `SupabaseService`)

- **Do NOT use** `@supabase/supabase-js` or `SupabaseService` for core feature implementation (such as authentication, contracts, checkouts, sales, administration, etc.).
- **Always inject** the global `DatabaseService` into your NestJS services:

  ```typescript
  import { DatabaseService } from '../database/database.service';

  constructor(private readonly databaseService: DatabaseService) {}
  ```

### 2.2 Writing Queries & Transactions

- Execute queries using raw SQL with the `query` method:
  ```typescript
  const result = await this.databaseService.query(
    `SELECT MaND, HoTen, Email FROM NguoiDung WHERE Email = $1`,
    [email],
  );
  return result.rows;
  ```
- For multi-step queries that modify data, always use transactions to guarantee atomicity:
  ```typescript
  await this.databaseService.transaction(async (client) => {
    // Use 'client.query' instead of 'this.databaseService.query' inside transactions
    await client.query(
      `INSERT INTO KhachHang (MaKH, HoTen, SoDienThoai, CCCD) VALUES ($1, $2, $3, $4)`,
      [maKh, hoTen, soDienThoai, cccd],
    );
    // ... additional queries
  });
  ```

---

## 3. ENGINE COMPATIBILITY (PostgreSQL & SQLite)

The backend has a built-in fallback system supporting both **PostgreSQL** (production/staging via Supabase) and **SQLite** (local file-based development).

To ensure compatibility:

1. **Use Parameterized Queries:** Always use `$1`, `$2`, etc. (PostgreSQL style). `DatabaseService` has a helper method `convertPgToSqlite` that automatically translates these placeholders to `?` when running on SQLite.
2. **Avoid Engine-Specific SQL Functions:** Keep queries standard. If you must use specific functions like string aggregation or array grouping, make sure it is handled in `database.service.ts` or is universally compatible.
3. **Automatic Schema Initialization:** Both PostgreSQL and SQLite run initialization schema from `001_schema.sql` automatically if the base tables are missing. If tables are already created (e.g., on Supabase), it will safely ignore the initialization step.

---

## 4. ARCHITECTURAL PATTERNS

- **Controllers:** Responsible only for routing, request validation (using DTOs), and HTTP response formatting. Do not write business logic or SQL queries in controllers.
- **Services:** All business logic, calculations, transactions, and SQL queries must reside here.
- **Global Database Module:** `DatabaseModule` is declared as `@Global()` and imported in `AppModule`. You do not need to import `DatabaseModule` in individual feature modules. Simply inject it.

---

## 5. ID GENERATION & AUTO-INCREMENT RULES (NEW)

- **Quy định phát sinh mã ID tự động dạng chuỗi / Rules for String ID Auto-Increment:**
  - For all tables utilizing string-based primary keys or identifiers (e.g., `ND_001`, `KH_001`, `PDK_001`, `LXP_001`, `PDC_001`, `HD_001`, `BBG_001`, etc.), when chugging a new row into the database, you **must** use a generation function that increments the value based on the current maximum ID.
  - **Absolutely do NOT** generate random IDs based on time (timestamps, random strings/bytes, UUIDs, etc.).
  - **Implementation Steps:**
    1. Query the current maximum ID value from the target table.
    2. Extract the prefix (e.g., `ND`, `KH`, `PDK`) and the numeric part (e.g., `001`, `002`).
    3. Increment the numeric portion by 1, pad it with leading zeros to ensure a consistent length (typically 3 digits), and combine it back with the prefix to form the new ID.
    *Concrete Example:* If the highest ID currently in the table is `ND_002`, inserting a new row must yield the ID `ND_003`.
