import { pool, q } from '../db.js';
import { SCHEMA } from './schema.js';
import { seed, seedQuestions, seedOrders } from './seed.js';

async function run() {
  for (let attempt = 1; attempt <= 30; attempt += 1) {
    try {
      await q('SELECT 1');
      break;
    } catch (err) {
      if (attempt === 30) throw err;
      console.log(`waiting for database (${attempt})...`);
      await new Promise((r) => setTimeout(r, 2000));
    }
  }

  await q(SCHEMA);
  const { rows } = await q('SELECT count(*)::int AS c FROM products');
  if (rows[0].c === 0) {
    console.log('seeding demo data...');
    await seed();
    console.log('seed complete');
  } else {
    console.log('database already seeded');
  }
  await seedQuestions();
  await seedOrders();
  await pool.end();
}

run().catch((err) => {
  console.error('setup failed', err);
  process.exit(1);
});
