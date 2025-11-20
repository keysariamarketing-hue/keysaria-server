const { PrismaClient } = require('@prisma/client');

async function checkTables() {
  const prisma = new PrismaClient();
  
  try {
    console.log('Checking if all tables exist in the database...');
    
    // List of all tables from Prisma schema (matching schema.prisma exactly)
    const tables = [
      'Role',
      'PermitedRoutes',
      'User',
      'Customer',
      'Sandok',
      'SandokProduct',
      'SandokOrder',
      'TimeSlot',
      'TimeSlotOrderRecord',
      'BannerImage',
      'Categories',
      'Collection',
      'Product',
      'ProductStock',
      'BillingAddresses',
      'ShippingAddress',
      'Wishlist',
      'MyCart',
      'payment',
      'Coupon',
      'UserCoupon',
      'ReviewAndRating',
      'NewOrder',
      'NewOrderitem',
      'MyOrder',
      'Tag',
      '_prisma_migrations'
    ];
    
    let allTablesExist = true;
    
    for (const table of tables) {
      try {
        // Try to query each table to see if it exists
        const result = await prisma.$queryRawUnsafe(`SELECT 1 FROM "${table}" LIMIT 1`);
        console.log(`✅ Table '${table}' exists`);
      } catch (error) {
        if (error.message.includes('does not exist')) {
          console.log(`❌ Table '${table}' does NOT exist`);
          allTablesExist = false;
        } else {
          console.log(`⚠️  Error checking table '${table}':`, error.message);
        }
      }
    }
    
    if (allTablesExist) {
      console.log('\n🎉 All tables from Prisma schema exist in the database!');
    } else {
      console.log('\n❌ Some tables are missing from the database.');
      console.log('You may need to run: npx prisma migrate reset --force');
    }
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

checkTables();