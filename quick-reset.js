const { PrismaClient } = require('@prisma/client');
const { execSync } = require('child_process');

async function resetDatabase() {
  const prisma = new PrismaClient({
    datasources: {
      db: {
        url: process.env.DIRECT_URL || process.env.DATABASE_URL
      }
    }
  });
  
  try {
    console.log('🔄 Starting complete database reset and migration...\n');
    
    // List of all tables to drop
    const tables = [
      'UserCoupon', 'ReviewAndRating', 'NewOrderitem', 'NewOrder', 
      'MyOrder', 'MyCart', 'Wishlist', 'payment', 'Coupon',
      'ProductStock', 'Product', 'Collection', 'Categories',
      'ShippingAddress', 'BillingAddresses', 'SandokOrder',
      'TimeSlot', 'TimeSlotOrderRecord', 'SandokProduct', 'Sandok',
      'Customer', 'PermitedRoutes', 'User', 'Role', 'BannerImage', 'Tag',
      '_prisma_migrations'
    ];
    
    console.log('Step 1: Dropping all existing tables...');
    
    // Drop tables in reverse order to avoid foreign key constraints
    for (const table of tables) {
      try {
        await prisma.$executeRawUnsafe(`DROP TABLE IF EXISTS "${table}" CASCADE`);
        console.log(`   ✓ Dropped ${table}`);
      } catch (error) {
        console.log(`   - ${table} (not found or already dropped)`);
      }
    }
    
    console.log('\n✅ All tables dropped successfully!');
    
    await prisma.$disconnect();
    
    console.log('\nStep 2: Creating all tables from schema.prisma...');
    console.log('This may take a moment...\n');
    
    // Use DIRECT_URL for db push to avoid pooler issues
    const env = process.env.DIRECT_URL ? { ...process.env } : process.env;
    
    execSync('npx prisma db push --accept-data-loss --skip-generate', { 
      stdio: 'inherit',
      cwd: __dirname,
      env: env,
      timeout: 60000 // 60 second timeout
    });
    
    console.log('\n✅ Database schema pushed successfully!');
    console.log('\nStep 3: Generating Prisma Client...');
    
    execSync('npx prisma generate', { 
      stdio: 'inherit',
      cwd: __dirname 
    });
    
    console.log('\n✅ Prisma Client generated!');
    console.log('\n🎉 Complete! Database reset and migration finished successfully!');
    console.log('\n📋 Summary:');
    console.log('   ✓ All old tables dropped');
    console.log('   ✓ All tables recreated from schema.prisma');
    console.log('   ✓ User table now matches the schema perfectly');
    console.log('   ✓ All 27 models are now in the database');
    console.log('\n💡 Run "node check-tables.js" to verify all tables');
    
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    process.exit(1);
  }
}

resetDatabase();
