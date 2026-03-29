// Simple in-memory database for demonstration
const users = [];
const expenses = [];
const companies = [];
const approvalRules = [];

let nextUserId = 1;
let nextExpenseId = 1;
let nextCompanyId = 1;
let nextApprovalRuleId = 1;

// Helper functions
const generateId = () => {
  return (Date.now() + Math.random()).toString(36);
};

// User operations
const createUser = (userData) => {
  const user = {
    _id: generateId(),
    ...userData,
    createdAt: new Date(),
    updatedAt: new Date(),
    isActive: true
  };
  users.push(user);
  return user;
};

const findUserByEmail = (email) => {
  return users.find(user => user.email === email);
};

const findUserById = (id) => {
  return users.find(user => user._id === id);
};

const getAllUsers = () => {
  return users;
};

const updateUser = (id, updateData) => {
  const userIndex = users.findIndex(user => user._id === id);
  if (userIndex !== -1) {
    users[userIndex] = { ...users[userIndex], ...updateData, updatedAt: new Date() };
    return users[userIndex];
  }
  return null;
};

const deleteUser = (id) => {
  const userIndex = users.findIndex(user => user._id === id);
  if (userIndex !== -1) {
    const deletedUser = users[userIndex];
    users.splice(userIndex, 1);
    return deletedUser;
  }
  return null;
};

// Company operations
const createCompany = (companyData) => {
  const company = {
    _id: generateId(),
    ...companyData,
    createdAt: new Date(),
    updatedAt: new Date()
  };
  companies.push(company);
  return company;
};

const findCompanyById = (id) => {
  return companies.find(company => company._id === id);
};

// Expense operations
const createExpense = (expenseData) => {
  const expense = {
    _id: generateId(),
    ...expenseData,
    createdAt: new Date(),
    updatedAt: new Date(),
    status: 'pending'
  };
  expenses.push(expense);
  return expense;
};

const getAllExpenses = () => {
  return expenses;
};

const findExpenseById = (id) => {
  return expenses.find(expense => expense._id === id);
};

const updateExpense = (id, updateData) => {
  const expenseIndex = expenses.findIndex(expense => expense._id === id);
  if (expenseIndex !== -1) {
    expenses[expenseIndex] = { ...expenses[expenseIndex], ...updateData, updatedAt: new Date() };
    return expenses[expenseIndex];
  }
  return null;
};

// Approval Rule operations
const createApprovalRule = (ruleData) => {
  const rule = {
    _id: generateId(),
    ...ruleData,
    createdAt: new Date(),
    updatedAt: new Date(),
    isActive: true
  };
  approvalRules.push(rule);
  return rule;
};

const getAllApprovalRules = () => {
  return approvalRules;
};

// Initialize with demo data
const initializeDemoData = async () => {
  const bcrypt = require('bcryptjs');
  
  // Create demo company
  const demoCompany = createCompany({
    name: 'Demo Company',
    defaultCurrency: 'INR',
    address: '123 Demo Street, Demo City',
    phone: '+1-555-0123',
    email: 'demo@company.com'
  });

  // Hash passwords for demo users
  const adminPassword = await bcrypt.hash('admin123', 10);
  const managerPassword = await bcrypt.hash('manager123', 10);
  const employeePassword = await bcrypt.hash('employee123', 10);

  // Create demo admin user
  const adminUser = createUser({
    firstName: 'Admin',
    lastName: 'User',
    email: 'admin@demo.com',
    password: adminPassword,
    role: 'admin',
    company: demoCompany._id,
    department: 'IT',
    position: 'System Administrator',
    employeeId: 'EMP001'
  });

  // Create demo manager user
  const managerUser = createUser({
    firstName: 'Manager',
    lastName: 'User',
    email: 'manager@demo.com',
    password: managerPassword,
    role: 'manager',
    company: demoCompany._id,
    department: 'Finance',
    position: 'Finance Manager',
    employeeId: 'EMP002',
    manager: adminUser._id
  });

  // Create demo employee user
  const employeeUser = createUser({
    firstName: 'Employee',
    lastName: 'User',
    email: 'employee@demo.com',
    password: employeePassword,
    role: 'employee',
    company: demoCompany._id,
    department: 'Sales',
    position: 'Sales Representative',
    employeeId: 'EMP003',
    manager: managerUser._id
  });

  // Create demo approval rule
  createApprovalRule({
    name: 'Default Approval Rule',
    company: demoCompany._id,
    type: 'percentage',
    conditions: [
      { field: 'amount', operator: '>', value: 100, action: 'require_manager_approval' },
      { field: 'amount', operator: '>', value: 500, action: 'require_admin_approval' }
    ],
    approvers: [
      { type: 'manager', order: 1 },
      { type: 'admin', order: 2 }
    ],
    isActive: true,
    createdBy: adminUser._id
  });

  // Create demo expenses
  createExpense({
    title: 'Business Lunch',
    description: 'Client meeting at downtown restaurant',
    amount: 8500.00,
    category: 'Meals & Entertainment',
    date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    status: 'pending',
    user: employeeUser._id,
    company: demoCompany._id,
    receiptUrl: '/uploads/receipt1.jpg',
    submittedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
  });

  createExpense({
    title: 'Office Supplies',
    description: 'Pens, notebooks, and printer paper',
    amount: 3500.00,
    category: 'Office Supplies',
    date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    status: 'approved',
    user: employeeUser._id,
    company: demoCompany._id,
    receiptUrl: '/uploads/receipt2.jpg',
    submittedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    approvedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    approvedBy: managerUser._id
  });

  createExpense({
    title: 'Travel Expense',
    description: 'Taxi fare to airport',
    amount: 6500.00,
    category: 'Travel',
    date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    status: 'rejected',
    user: managerUser._id,
    company: demoCompany._id,
    receiptUrl: '/uploads/receipt3.jpg',
    submittedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    rejectedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000 + 12 * 60 * 60 * 1000).toISOString(),
    rejectedBy: adminUser._id,
    reason: 'Missing proper documentation'
  });

  createExpense({
    title: 'Software License',
    description: 'Annual subscription for project management tool',
    amount: 22000.00,
    category: 'Software',
    date: new Date().toISOString().split('T')[0],
    status: 'pending',
    user: managerUser._id,
    company: demoCompany._id,
    receiptUrl: '/uploads/receipt4.jpg',
    submittedAt: new Date().toISOString()
  });

  console.log('Demo data initialized');
  console.log('Admin: admin@demo.com / admin123');
  console.log('Manager: manager@demo.com / manager123');
  console.log('Employee: employee@demo.com / employee123');
};

module.exports = {
  createUser,
  findUserByEmail,
  findUserById,
  getAllUsers,
  updateUser,
  deleteUser,
  createCompany,
  findCompanyById,
  createExpense,
  getAllExpenses,
  findExpenseById,
  updateExpense,
  createApprovalRule,
  getAllApprovalRules,
  initializeDemoData
};
