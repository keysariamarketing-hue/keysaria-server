const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function seedAdminUser() {
  try {
    console.log('Starting admin user seeding...');

    // Check if bcrypt is available
    if (!bcrypt) {
      throw new Error('bcrypt is not available. Please install it with: npm install bcrypt');
    }

    // Hash the password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash('wgBRB@!NUJJScj07b0Sv', saltRounds);
    console.log('Password hashed successfully');

    // Check if Admin role exists, create if not
    let adminRole = await prisma.role.findFirst({
      where: { name: 'Admin' }
    });

    if (!adminRole) {
      console.log('Admin role not found, creating it...');
      adminRole = await prisma.role.create({
        data: {
          name: 'Admin',
          rank: 1,
          roleId: 'admin',
        }
      });
      console.log('Admin role created with ID:', adminRole.id);
    } else {
      console.log('Admin role already exists with ID:', adminRole.id);
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: 'keysariamarketing@gmail.com' }
    });

    if (existingUser) {
      console.log('Admin user already exists. Updating password...');
      
      // Update the existing user with new password and all required fields
      await prisma.user.update({
        where: { email: 'keysariamarketing@gmail.com' },
        data: {
          password: hashedPassword,
          fullName: 'Keysaria Admin',
          gender: 'Male',
          dob: new Date('1990-01-01'),
          phone: '9876543210',
          houseNo: 'Admin House',
          street: 'Admin Street',
          landmark: 'Admin Office',
          pincode: 110001,
          city: 'Delhi',
          state: 'Delhi',
          roleId: adminRole.id,
          isVerifiedEmail: true,
          isActive: true,
          resetToken: null,
          resetTokenExpiry: new Date(),
          refreshToken: null
        }
      });
      console.log('✅ Admin user updated successfully');
    } else {
      console.log('Creating new admin user...');
      
      // Create new admin user with all required fields from schema
      const adminUser = await prisma.user.create({
        data: {
          fullName: 'Keysaria Admin',
          gender: 'Male',
          dob: new Date('1990-01-01'),
          phone: '9876543210',
          email: 'keysariamarketing@gmail.com',
          houseNo: 'Admin House',
          street: 'Admin Street',
          landmark: 'Admin Office',
          pincode: 110001,
          city: 'Delhi',
          state: 'Delhi',
          password: hashedPassword,
          roleId: adminRole.id,
          isVerifiedEmail: true,
          isActive: true,
          resetToken: null,
          resetTokenExpiry: new Date(),
          refreshToken: null
        }
      });
      console.log('✅ Admin user created successfully with ID:', adminUser.id);
    }

    // Verify the user was created/updated
    const finalUser = await prisma.user.findUnique({
      where: { email: 'keysariamarketing@gmail.com' },
      include: { role: true }
    });

    console.log('\n✅ Admin user seeding completed successfully!');
    console.log('\n📋 Admin User Details:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('ID:             ', finalUser.id);
    console.log('Email:          ', finalUser.email);
    console.log('Password:       ', 'wgBRB@!NUJJScj07b0Sv');
    console.log('Full Name:      ', finalUser.fullName);
    console.log('Phone:          ', finalUser.phone);
    console.log('Role:           ', finalUser.role.name);
    console.log('Role ID:        ', finalUser.roleId);
    console.log('Is Active:      ', finalUser.isActive);
    console.log('Email Verified: ', finalUser.isVerifiedEmail);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('\n🔑 Login Credentials:');
    console.log('   Email:    keysariamarketing@gmail.com');
    console.log('   Password: wgBRB@!NUJJScj07b0Sv');
    console.log('\n💡 You can now use these credentials to login!');

  } catch (error) {
    console.error('❌ Error seeding admin user:', error.message);
    if (error.code) {
      console.error('Error code:', error.code);
    }
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Run the seeder if this file is executed directly
if (require.main === module) {
  seedAdminUser()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}

module.exports = { seedAdminUser };