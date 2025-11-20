const { execSync } = require('child_process');

console.log('🔄 Starting database reset and sync process...\n');

try {
  console.log('Step 1: Pushing schema to database (this will reset and recreate all tables)...');
  console.log('⚠️  WARNING: This will DROP ALL EXISTING DATA!\n');
  
  execSync('npx prisma db push --force-reset --accept-data-loss', { 
    stdio: 'inherit',
    cwd: __dirname 
  });
  
  console.log('\n✅ Database schema pushed successfully!');
  console.log('\nStep 2: Generating Prisma Client...');
  
  execSync('npx prisma generate', { 
    stdio: 'inherit',
    cwd: __dirname 
  });
  
  console.log('\n✅ Prisma Client generated!');
  console.log('\n🎉 Database reset and sync completed successfully!');
  console.log('\n📋 Summary:');
  console.log('   - All old tables have been dropped');
  console.log('   - All tables recreated according to schema.prisma');
  console.log('   - User table now matches the schema perfectly');
  console.log('\n💡 Next step: Run "node check-tables.js" to verify all tables exist');
  
} catch (error) {
  console.error('\n❌ Error during process:', error.message);
  console.log('\n💡 You can also run these commands manually:');
  console.log('   npx prisma db push --force-reset --accept-data-loss');
  console.log('   npx prisma generate');
  process.exit(1);
}
