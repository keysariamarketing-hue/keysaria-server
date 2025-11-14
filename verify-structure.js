const { exec } = require('child_process');

// Script to verify User table structure using direct SQL query
exec('npx prisma db execute --stdin', {
  input: `SELECT column_name, data_type, is_nullable FROM information_schema.columns WHERE table_name = 'User' AND table_schema = 'public' ORDER BY ordinal_position;`
}, (error, stdout, stderr) => {
  if (error) {
    console.error('Error:', error.message);
    return;
  }
  
  if (stderr) {
    console.error('Stderr:', stderr);
    return;
  }
  
  console.log('User table structure:');
  console.log(stdout);
});