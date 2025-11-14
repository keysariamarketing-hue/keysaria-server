const { exec } = require('child_process');

// Simple script to verify tables using direct SQL query
exec('npx prisma db execute --stdin --schema=prisma/schema.prisma', {
  input: `SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name;`
}, (error, stdout, stderr) => {
  if (error) {
    console.error('Error:', error.message);
    return;
  }
  
  if (stderr) {
    console.error('Stderr:', stderr);
    return;
  }
  
  console.log('Tables in database:');
  console.log(stdout);
});