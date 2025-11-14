// test-db-connection.js
require('dotenv').config(); // Loads your .env vars (DATABASE_URL, etc.)

const { Client } = require('pg'); // From your dependencies

async function testConnection() {
  const client = new Client({
    connectionString: process.env.DATABASE_URL, // Use pooled URL for testing
  });

  try {
    console.log('🔄 Attempting to connect to Supabase DB...');
    await client.connect();
    console.log('✅ Connected successfully!');

    // Run a simple query to verify (gets current timestamp)
    const result = await client.query('SELECT NOW() as current_time');
    console.log('⏰ Current DB time:', result.rows[0].current_time);

    await client.end(); // Close connection
    console.log('🔌 Connection closed.');
  } catch (error) {
    console.error('❌ Connection failed:', error.message);
    if (error.code) {
      console.error('Error code:', error.code); // e.g., 'ECONNREFUSED' or '28P01' (auth)
    }
    process.exit(1); // Exit with error
  }
}

testConnection();