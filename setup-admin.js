const { Client } = require('pg');
const bcrypt = require('bcrypt');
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

async function ensureAdmin() {
  const connectionString = process.env.DATABASE_URL || process.env.DIRECT_URL;
  if (!connectionString) {
    throw new Error('DATABASE_URL or DIRECT_URL must be set');
  }

  const client = new Client({ connectionString });
  await client.connect();

  try {
    // Ensure Role table has Admin role
    const adminRole = await client.query(
      'SELECT id FROM "Role" WHERE roleId = $1 LIMIT 1',
      ['ADMIN']
    );
    let roleId;
    if (adminRole.rows.length === 0) {
      const inserted = await client.query(
        'INSERT INTO "Role" (name, rank, roleId) VALUES ($1, $2, $3) RETURNING id',
        ['Admin', 1, 'ADMIN']
      );
      roleId = inserted.rows[0].id;
      console.log('Created Admin role');
    } else {
      roleId = adminRole.rows[0].id;
      console.log('Admin role exists');
    }

    const email = 'keysariamarketing@gmail.com';
    const plainPassword = 'wgBRB@!NUJJScj07b0Sv';
    const hash = await bcrypt.hash(plainPassword, 10);

    // Try to find existing user
    const existing = await client.query('SELECT id FROM "User" WHERE email = $1 LIMIT 1', [email]);
    if (existing.rows.length === 0) {
      await client.query(
        `INSERT INTO "User" (
          "fullName", gender, dob, phone, email, password, roleId, "isVerifiedEmail", "isActive"
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, true, true)`,
        [
          'Keysaria Admin',
          'male',
          '2001-01-01',
          '7777777777',
          email,
          hash,
          roleId,
        ]
      );
      console.log('Created admin user');
    } else {
      await client.query(
        `UPDATE "User" SET password = $1, roleId = $2, "isActive" = true, "isVerifiedEmail" = true, "updatedAt" = NOW() WHERE email = $3`,
        [hash, roleId, email]
      );
      console.log('Updated admin user');
    }

    const check = await client.query('SELECT id, email, "fullName" FROM "User" WHERE email = $1', [email]);
    console.log('Admin user:', check.rows[0]);
  } finally {
    await client.end();
  }
}

ensureAdmin().catch(err => {
  console.error('Failed to ensure admin:', err);
  process.exit(1);
});