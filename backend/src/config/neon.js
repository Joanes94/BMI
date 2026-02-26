const { neon } = require('@neondatabase/serverless');

if (!process.env.NEON_DATABASE_URL) {
  throw new Error('NEON_DATABASE_URL manquant dans .env.local');
}

const sql = neon(process.env.NEON_DATABASE_URL);

const initNeonDB = async () => {
  await sql`CREATE EXTENSION IF NOT EXISTS pgcrypto`;
  await sql`
    CREATE TABLE IF NOT EXISTS equipment_images (
      id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      equipment_id TEXT NOT NULL,
      filename     TEXT NOT NULL,
      mimetype     TEXT NOT NULL,
      size         INTEGER NOT NULL,
      url          TEXT NOT NULL,
      data         BYTEA NOT NULL,
      uploaded_at  TIMESTAMPTZ DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS product_images (
      id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      product_id   TEXT NOT NULL,
      filename     TEXT NOT NULL,
      mimetype     TEXT NOT NULL,
      size         INTEGER NOT NULL,
      url          TEXT NOT NULL,
      data         BYTEA NOT NULL,
      uploaded_at  TIMESTAMPTZ DEFAULT NOW()
    )
  `;

  await sql`
    ALTER TABLE equipment_images
    ADD COLUMN IF NOT EXISTS data BYTEA
  `;
};

module.exports = { sql, initNeonDB };
