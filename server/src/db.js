import pg from 'pg';

const { Pool } = pg;

export const pool = new Pool({
  connectionString:
    process.env.DATABASE_URL ||
    'postgres://digi:digi_dev_password@db:5432/digikilometer',
  max: 10,
});

export const q = (text, params) => pool.query(text, params);

export const faMoney = (n) => Number(n || 0).toLocaleString('en-US');

export function orderCode() {
  const n = Math.floor(100000 + Math.random() * 900000);
  return `DK-${n}`;
}
