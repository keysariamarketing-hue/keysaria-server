const axios = require('axios');

// Your JWT token
const JWT_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySW5mbyI6eyJmdWxsTmFtZSI6IktleXNhcmlhIE1hcmtldGluZyIsImlkIjoiNTRlMDgwMzQtMDNhMS00OWQ0LWI1OTctZDE0NzA5M2RmMGJhIn0sImlhdCI6MTc2MjYyNTU0OSwiZXhwIjoxNzYzMjMwMzQ5fQ.HtZ30wQrl62cGnbyMWdDZ9Fq0sAZCNJRHoTjdkmCUcs';

// Base URL
const BASE_URL = 'http://localhost:3500/api/v1';

// Test endpoints
const endpoints = [
  // Admin product endpoints (requires JWT)
  '/admin/product/getAllProductsList',
  '/admin/product/getBestSellerProducts',
  
  // Public product endpoints (no JWT needed)
  '/public/product/getProduct',
  '/public/product/getBestsellers',
  '/public/product/getFeaturedProducts'
];

async function testEndpoints() {
  console.log('Testing JWT Token for Product APIs...\n');
  
  for (const endpoint of endpoints) {
    const url = `${BASE_URL}${endpoint}`;
    const isAdminEndpoint = endpoint.includes('/admin/');
    
    console.log(`Testing: ${endpoint}`);
    console.log(`URL: ${url}`);
    
    try {
      const config = {
        headers: {}
      };
      
      // Add Authorization header only for admin endpoints
      if (isAdminEndpoint) {
        config.headers.Authorization = `Bearer ${JWT_TOKEN}`;
        console.log('Using JWT Token: YES');
      } else {
        console.log('Using JWT Token: NO (Public endpoint)');
      }
      
      const response = await axios.get(url, config);
      
      console.log('✅ SUCCESS');
      console.log(`Status: ${response.status}`);
      console.log(`Response Data: ${JSON.stringify(response.data, null, 2).substring(0, 200)}...`);
      console.log('---\n');
      
    } catch (error) {
      console.log('❌ ERROR');
      
      if (error.response) {
        console.log(`Status: ${error.response.status}`);
        console.log(`Error Message: ${error.response.data?.message || error.response.statusText}`);
        
        if (error.response.status === 401) {
          console.log('🔐 Authentication failed - Invalid or expired JWT token');
        } else if (error.response.status === 403) {
          console.log('🚫 Access forbidden - Token valid but insufficient permissions');
        }
        
      } else if (error.request) {
        console.log('🌐 Network error - Server might not be running');
        console.log(`Error: ${error.message}`);
      } else {
        console.log('⚡ Unexpected error');
        console.log(`Error: ${error.message}`);
      }
      
      console.log('---\n');
    }
  }
}

// Test token decoding (just to verify the token structure)
function testTokenDecoding() {
  console.log('🔍 Analyzing JWT Token Structure...');
  
  try {
    const tokenParts = JWT_TOKEN.split('.');
    
    if (tokenParts.length === 3) {
      const payload = JSON.parse(Buffer.from(tokenParts[1], 'base64').toString());
      
      console.log('✅ Token structure is valid');
      console.log('Token Payload:', JSON.stringify(payload, null, 2));
      
      // Check token expiration
      const currentTime = Math.floor(Date.now() / 1000);
      if (payload.exp && payload.exp < currentTime) {
        console.log('⚠️  Token has EXPIRED');
        console.log(`Expiration: ${new Date(payload.exp * 1000).toLocaleString()}`);
        console.log(`Current: ${new Date(currentTime * 1000).toLocaleString()}`);
      } else if (payload.exp) {
        console.log('✅ Token is still VALID');
        console.log(`Expires: ${new Date(payload.exp * 1000).toLocaleString()}`);
      }
      
    } else {
      console.log('❌ Invalid JWT token structure');
    }
    
  } catch (error) {
    console.log('❌ Failed to decode JWT token');
    console.log(`Error: ${error.message}`);
  }
  
  console.log('---\n');
}

// Run the tests
async function main() {
  console.log('='.repeat(60));
  console.log('PRODUCT API JWT TOKEN TESTER');
  console.log('='.repeat(60));
  
  testTokenDecoding();
  await testEndpoints();
  
  console.log('='.repeat(60));
  console.log('TEST COMPLETED');
  console.log('='.repeat(60));
}

// Execute the main function
main().catch(console.error);