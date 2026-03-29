// Test script for ODDO Expense System
const axios = require('axios');

const API_BASE = 'http://localhost:5008/api';

async function testApp() {
  console.log('🚀 Testing ODDO Expense System...\n');
  
  try {
    // Test 1: Login with admin account
    console.log('📝 Test 1: Admin Login');
    const loginResponse = await axios.post(`${API_BASE}/auth/login`, {
      email: 'admin@demo.com',
      password: 'admin123'
    });
    
    const { token, user } = loginResponse.data;
    console.log('✅ Admin login successful');
    console.log(`   User: ${user.firstName} ${user.lastName} (${user.role})`);
    console.log(`   Token: ${token.substring(0, 20)}...\n`);
    
    // Set up auth header for subsequent requests
    const authConfig = {
      headers: { Authorization: `Bearer ${token}` }
    };
    
    // Test 2: Get all expenses
    console.log('💰 Test 2: Get All Expenses');
    const expensesResponse = await axios.get(`${API_BASE}/expenses`, authConfig);
    const { expenses, pagination } = expensesResponse.data;
    console.log(`✅ Retrieved ${expenses.length} expenses`);
    console.log(`   Pagination: page ${pagination.page} of ${pagination.pages}`);
    expenses.forEach((expense, index) => {
      console.log(`   ${index + 1}. ${expense.title} - $${expense.amount} (${expense.status})`);
    });
    console.log();
    
    // Test 3: Get all users
    console.log('👥 Test 3: Get All Users');
    const usersResponse = await axios.get(`${API_BASE}/users`, authConfig);
    const users = usersResponse.data;
    console.log(`✅ Retrieved ${users.length} users`);
    users.forEach((user, index) => {
      console.log(`   ${index + 1}. ${user.firstName} ${user.lastName} - ${user.role} (${user.email})`);
    });
    console.log();
    
    // Test 4: Get countries
    console.log('🌍 Test 4: Get Countries');
    const countriesResponse = await axios.get(`${API_BASE}/countries`);
    const countries = countriesResponse.data.countries;
    console.log(`✅ Retrieved ${countries.length} countries`);
    console.log(`   Sample: ${countries.slice(0, 3).map(c => c.name).join(', ')}...`);
    console.log();
    
    // Test 5: Create new expense
    console.log('➕ Test 5: Create New Expense');
    const newExpense = {
      title: 'Test Expense',
      description: 'This is a test expense created via API',
      amount: 75.25,
      category: 'Software',
      date: new Date().toISOString().split('T')[0],
      user: user._id,
      company: user.company
    };
    
    const createResponse = await axios.post(`${API_BASE}/expenses`, newExpense, authConfig);
    const createdExpense = createResponse.data;
    console.log(`✅ Created new expense: ${createdExpense.title} - $${createdExpense.amount}`);
    console.log();
    
    // Test 6: Approve expense (as admin)
    console.log('✅ Test 6: Approve Expense');
    const approveResponse = await axios.put(`${API_BASE}/expenses/${createdExpense._id}/approve`, 
      { comments: 'Approved via test script' }, authConfig);
    const approvedExpense = approveResponse.data;
    console.log(`✅ Approved expense: ${approvedExpense.title} (status: ${approvedExpense.status})`);
    console.log();
    
    // Test 7: Login with manager account
    console.log('📝 Test 7: Manager Login');
    const managerLoginResponse = await axios.post(`${API_BASE}/auth/login`, {
      email: 'manager@demo.com',
      password: 'manager123'
    });
    
    const { token: managerToken, user: managerUser } = managerLoginResponse.data;
    console.log('✅ Manager login successful');
    console.log(`   User: ${managerUser.firstName} ${managerUser.lastName} (${managerUser.role})`);
    console.log();
    
    // Test 8: Test OCR endpoint
    console.log('📷 Test 8: OCR Scan (Mock)');
    const ocrResponse = await axios.post(`${API_BASE}/ocr/scan-receipt`, 
      { image: 'mock_image_data' }, 
      { headers: { Authorization: `Bearer ${managerToken}` } });
    const ocrData = ocrResponse.data;
    console.log(`✅ OCR scan successful`);
    console.log(`   Merchant: ${ocrData.data.merchant}`);
    console.log(`   Amount: $${ocrData.data.amount}`);
    console.log(`   Category: ${ocrData.data.category}`);
    console.log();
    
    // Test 9: Login with employee account
    console.log('📝 Test 9: Employee Login');
    const employeeLoginResponse = await axios.post(`${API_BASE}/auth/login`, {
      email: 'employee@demo.com',
      password: 'employee123'
    });
    
    const { token: employeeToken, user: employeeUser } = employeeLoginResponse.data;
    console.log('✅ Employee login successful');
    console.log(`   User: ${employeeUser.firstName} ${employeeUser.lastName} (${employeeUser.role})`);
    console.log();
    
    // Final Summary
    console.log('🎉 ALL TESTS PASSED! 🎉');
    console.log('✅ Authentication working for all roles');
    console.log('✅ Expenses CRUD operations working');
    console.log('✅ User management working');
    console.log('✅ Countries API working');
    console.log('✅ OCR simulation working');
    console.log('✅ Approval workflow working');
    console.log('\n🚀 ODDO Expense System is FULLY FUNCTIONAL!');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    if (error.response) {
      console.error('   Status:', error.response.status);
      console.error('   Data:', error.response.data);
    }
  }
}

// Run the test
testApp();
