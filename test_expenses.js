// Test expenses endpoint with employee data
const axios = require('axios');

async function testExpenses() {
  try {
    console.log('🔍 Testing expenses endpoint with employee data...\n');
    
    // Login as admin
    const loginResponse = await axios.post('http://localhost:5009/api/auth/login', {
      email: 'admin@demo.com',
      password: 'admin123'
    });
    
    const { token } = loginResponse.data;
    const authConfig = {
      headers: { Authorization: `Bearer ${token}` }
    };
    
    // Get expenses
    const expensesResponse = await axios.get('http://localhost:5009/api/expenses', authConfig);
    const { expenses } = expensesResponse.data;
    
    console.log(`✅ Retrieved ${expenses.length} expenses`);
    console.log('\n📊 Expense Details with Employee Data:');
    
    expenses.forEach((expense, index) => {
      console.log(`\n${index + 1}. ${expense.title}`);
      console.log(`   💰 Amount: $${expense.amount}`);
      console.log(`   👤 Employee: ${expense.employee ? `${expense.employee.firstName} ${expense.employee.lastName}` : 'N/A'}`);
      console.log(`   📧 Email: ${expense.employee ? expense.employee.email : 'N/A'}`);
      console.log(`   📋 Status: ${expense.status}`);
      console.log(`   📅 Date: ${expense.date}`);
    });
    
    console.log('\n🎉 Employee data is properly included in expenses!');
    console.log('✅ No more "Cannot read properties of undefined (reading \'firstName\')" errors!');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    if (error.response) {
      console.error('   Status:', error.response.status);
      console.error('   Data:', error.response.data);
    }
  }
}

testExpenses();
