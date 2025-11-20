const fs = require('fs');
const path = require('path');
const { Client } = require('pg');

// Load environment variables from .env (fallback to .env.dev if needed)
(() => {
  const envPath = path.join(process.cwd(), '.env');
  const devEnvPath = path.join(process.cwd(), '.env.dev');
  try {
    if (fs.existsSync(envPath)) {
      require('dotenv').config({ path: envPath });
      console.log('Loaded environment from .env');
    } else if (fs.existsSync(devEnvPath)) {
      require('dotenv').config({ path: devEnvPath });
      console.log('Loaded environment from .env.dev');
    } else {
      console.warn('No .env or .env.dev found; expecting env vars to be set');
    }
  } catch (e) {
    console.warn('Failed to load dotenv:', e.message);
  }
})();

async function run() {
  const sqlFileArg = process.argv[2] || 'prisma_init.sql';
  const sqlPath = path.isAbsolute(sqlFileArg)
    ? sqlFileArg
    : path.join(process.cwd(), sqlFileArg);

  if (!fs.existsSync(sqlPath)) {
    console.error(`SQL file not found: ${sqlPath}`);
    process.exit(1);
  }

  const sql = fs.readFileSync(sqlPath, 'utf-8');

  const connectionString = process.env.DATABASE_URL || process.env.DIRECT_URL;
  if (!connectionString) {
    console.error('DATABASE_URL or DIRECT_URL must be set in environment.');
    process.exit(1);
  }

  const client = new Client({ connectionString });
  try {
    await client.connect();
    console.log(`Connected to DB. Applying SQL from ${sqlPath}...`);

    // Execute the entire SQL as a single batch to avoid splitter issues with DO $$ blocks
    await client.query(sql);
    console.log('SQL applied successfully.');
  } catch (err) {
    console.error('Failed to apply SQL:', err);
    process.exit(1);
  } finally {
    await client.end();
  }
}

run();