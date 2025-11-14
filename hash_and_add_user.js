const bcrypt = require('bcrypt');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function addAdminUser() {
  try {
    // Hash the password
    const password = 'wgBRB@!NUJJScj07b0Sv';
    const hashedPassword = await bcrypt.hash(password, 10);
    
    console.log('Hashed password:', hashedPassword);
    
    // Check if admin role exists, create if not
    let adminRole = await prisma.role.findFirst({
      where: { name: 'Admin' }
    });
    
    if (!adminRole) {
      adminRole = await prisma.role.create({
        data: {
          name: 'Admin',
          rank: 1,
          roleId: 'admin',
          createdAt: new Date(),
          updatedAt: new Date()
        }
      });
      console.log('Created admin role:', adminRole);
    }
    
    // Check if user already exists
    const existingUser = await prisma.user.findFirst({
      where: { email: 'keysariamarketing@gmail.com' }
    });
    
    if (existingUser) {
      console.log('User already exists, updating password...');
      // Update the existing user with the correct hashed password
      const updatedUser = await prisma.user.update({
        where: { id: existingUser.id },
        data: {
          password: hashedPassword,
          updatedAt: new Date()
        }
      });
      console.log('User updated:', updatedUser);
    } else {
      // Create new user with hashed password
      const newUser = await prisma.user.create({
        data: {
          fullName: 'Keysaria Marketing',
          email: 'keysariamarketing@gmail.com',
          password: hashedPassword,
          role_id: adminRole.id,
          createdAt: new Date(),
          updatedAt: new Date()
        }
      });
      console.log('User created:', newUser);
    }
    
    console.log('Admin user added/updated successfully!');
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

addAdminUser();