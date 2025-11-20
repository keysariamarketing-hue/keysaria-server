const { Client } = require('pg');
const path = require('path');
const fs = require('fs');

// Load env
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
  const tableName = process.argv[2] || 'User';
  const connectionString = process.env.DATABASE_URL || process.env.DIRECT_URL;
  if (!connectionString) {
    console.error('DATABASE_URL or DIRECT_URL must be set');
    process.exit(1);
  }
  const client = new Client({ connectionString });
  await client.connect();

  try {
    const q = `
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_schema = 'public' AND table_name = $1
      ORDER BY ordinal_position;
    `;
    const { rows } = await client.query(q, [tableName]);
    if (rows.length === 0) {
      console.log(`Table '${tableName}' does not exist or has no columns`);
    } else {
      console.log(`Columns for '${tableName}':`);
      rows.forEach(r => {
        console.log(`- ${r.column_name} (${r.data_type}) nullable=${r.is_nullable}`);
      });
    }
  } finally {
    await client.end();
  }
}

run().catch(err => {
  console.error('Error inspecting columns:', err);
  process.exit(1);
});