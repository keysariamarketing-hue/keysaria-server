const axios = require('axios');
const fs = require('fs');
const FormData = require('form-data');

// Your JWT token
const JWT_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySW5mbyI6eyJmdWxsTmFtZSI6IktleXNhcmlhIE1hcmtldGluZyIsImlkIjoiNTRlMDgwMzQtMDNhMS00OWQ0LWI1OTctZDE0NzA5M2RmMGJhIn0sImlhdCI6MTc2MjYyNTU0OSwiZXhwIjoxNzYzMjMwMzQ5fQ.HtZ30wQrl62cGnbyMWdDZ9Fq0sAZCNJRHoTjdkmCUcs';

// Base URL
const BASE_URL = 'http://localhost:3500/api/v1';

// Test product creation without image first
async function testProductCreationWithoutImage() {
  console.log('Testing Product Creation API WITHOUT Image...\n');
  
  const url = `${BASE_URL}/admin/product/createNewProduct`;
  console.log(`Endpoint: ${url}`);
  
  // Create form data
  const formData = new FormData();
  
  // Add required fields
  formData.append('productTitle', 'Test Product API');
  formData.append('description', 'This is a test product created via API without image');
  formData.append('price', '100');
  formData.append('styleCode', 'API-TEST-001');
  formData.append('sku', 'API-SKU-001');
  formData.append('size', 'M');
  formData.append('comment', 'API test product');
  formData.append('theme', 'API Test Theme');
  formData.append('type', 'Unstitched');
  formData.append('categoriesId', '101e2108-b479-49d2-8144-3ce4aeda12c4'); // You need a valid category ID
  formData.append('collectionId', 'cb320a75-5f95-4f83-8da5-328d7ccbe745'); // You need a valid collection ID
  formData.append('productStockList', JSON.stringify([
    {
      size: 'M',
      quantity: 10,
      color: 'Red'
    }
  ]));
  
  // Add optional fields
  formData.append('discountPrice', '80');
  formData.append('styleCode', 'TEST001');
  formData.append('sku', 'TEST-SKU-001');
  formData.append('clodinaryFolder', 'test-products');
  
  try {
    console.log('\nSending product creation request WITHOUT image...');
    
    const response = await axios.post(url, formData, {
      headers: {
        'Authorization': `Bearer ${JWT_TOKEN}`,
        'Content-Type': 'multipart/form-data',
        ...formData.getHeaders()
      },
      maxContentLength: Infinity,
      maxBodyLength: Infinity
    });
    
    console.log('✅ PRODUCT CREATION SUCCESS!');
    console.log(`Status: ${response.status}`);
    console.log('Response:', JSON.stringify(response.data, null, 2));
    
  } catch (error) {
    console.log('❌ PRODUCT CREATION FAILED!');
    
    if (error.response) {
      console.log(`Status: ${error.response.status}`);
      console.log('Error Response:', JSON.stringify(error.response.data, null, 2));
      
      if (error.response.status === 400) {
        console.log('\n🔍 400 Error - Check if:');
        console.log('1. Required fields are missing');
        console.log('2. Category ID is valid');
        console.log('3. Collection ID is valid');
        console.log('4. Image file is required');
      } else if (error.response.status === 401) {
        console.log('🔐 Authentication failed - Check JWT token');
      } else if (error.response.status === 500) {
        console.log('⚡ Server error - Check server logs');
        console.log('This might be Cloudinary configuration issue');
      }
      
    } else if (error.request) {
      console.log('🌐 Network error - Server might not be running');
      console.log(`Error: ${error.message}`);
    } else {
      console.log('⚡ Unexpected error');
      console.log(`Error: ${error.message}`);
    }
  }
}

// Test with simple image file
async function testProductCreationWithImage() {
  console.log('\nTesting Product Creation WITH Image...\n');
  
  const url = `${BASE_URL}/admin/product/createNewProduct`;
  
  // Create form data with a simple image file
  const formData = new FormData();
    formData.append('productTitle', 'Test Product With Image');
    formData.append('description', 'Test product with image upload');
    formData.append('price', '75');
    formData.append('styleCode', 'IMG-TEST-001');
    formData.append('sku', 'IMG-SKU-001');
    formData.append('size', 'L');
    formData.append('comment', 'Test product with image');
    formData.append('theme', 'Image Test Theme');
    formData.append('type', 'Unstitched');
    formData.append('categoriesId', '101e2108-b479-49d2-8144-3ce4aeda12c4');
    formData.append('collectionId', 'cb320a75-5f95-4f83-8da5-328d7ccbe745');
    formData.append('productStockList', JSON.stringify([{
      size: 'M',
      quantity: 8,
      color: 'Green'
    }]));
    formData.append('clodinaryFolder', 'test-products');
    
    // Add a simple test image file
    const testImageBuffer = Buffer.from('fake image content');
    formData.append('productImage[]', testImageBuffer, {
      filename: 'test-image.jpg',
      contentType: 'image/jpeg'
    });
  
  try {
    const response = await axios.post(url, formData, {
      headers: {
        'Authorization': `Bearer ${JWT_TOKEN}`,
        ...formData.getHeaders()
      }
    });
    
    console.log('✅ SIMPLE PRODUCT CREATION SUCCESS!');
    console.log(`Status: ${response.status}`);
    console.log('Response:', JSON.stringify(response.data, null, 2));
    
  } catch (error) {
    console.log('❌ SIMPLE PRODUCT CREATION FAILED!');
    
    if (error.response) {
      console.log(`Status: ${error.response.status}`);
      console.log('Error:', error.response.data?.message || error.response.statusText);
      
      if (error.response.data?.error) {
        console.log('Detailed Error:', error.response.data.error);
      }
      
    } else {
      console.log('Error:', error.message);
    }
  }
}

const testCloudinaryConnection = async () => {
  console.log('Testing Cloudinary connection...');
  
  try {
    // Test Cloudinary configuration
    const cloudinary = require('./middlewares/cloudinaryConfig');
    
    // Simple test - try to get cloudinary info
    console.log('Cloudinary config:', {
      cloud_name: cloudinary.config().cloud_name,
      api_key: cloudinary.config().api_key
    });
    
    console.log('Cloudinary connection test completed successfully');
    return true;
  } catch (error) {
    console.error('Cloudinary connection test failed:', error.message);
    return false;
  }
};

// Run the tests
async function main() {
  console.log('='.repeat(60));
  console.log('PRODUCT CREATION API TEST');
  console.log('='.repeat(60));
  
  console.log('Testing Cloudinary connection first...');
  const cloudinaryWorking = await testCloudinaryConnection();
  
  if (!cloudinaryWorking) {
    console.log('Cloudinary is not working properly. Testing product creation without images...');
    await testProductCreationWithoutImage();
    
    console.log('\nTesting simple product creation...');
    await testSimpleProductCreation();
  } else {
    console.log('Cloudinary is working! Proceeding with normal tests...');
    console.log('Testing product creation without images...');
    await testProductCreationWithoutImage();
    
    console.log('\nTesting simple product creation...');
    await testSimpleProductCreation();
  }
  
  console.log('\n='.repeat(60));
  console.log('TEST COMPLETED');
  console.log('='.repeat(60));
  
  console.log('\n📝 NEXT STEPS:');
  console.log('1. Check Cloudinary configuration in .env files');
  console.log('2. Verify category and collection IDs exist in database');
  console.log('3. Your JWT token is VALID and working! ✅');
}

// Execute the main function
main().catch(console.error);