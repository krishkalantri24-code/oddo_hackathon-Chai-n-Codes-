import React, { useState, useEffect } from 'react';
import AuthSystem from './AuthSystem';
import { 
  PlusIcon,
  ReceiptPercentIcon,
  ClockIcon,
  CheckCircleIcon,
  UserGroupIcon,
  ChartBarIcon,
  MagnifyingGlassIcon,
  PencilIcon,
  TrashIcon,
  DocumentTextIcon,
  BanknotesIcon,
  HomeIcon,
  Cog6ToothIcon,
  HandThumbUpIcon,
  HandThumbDownIcon,
  GlobeAltIcon,
  UserIcon,
  ArrowRightOnRectangleIcon
} from '@heroicons/react/24/outline';
import { 
  formatCurrency, 
  convertCurrency, 
  COUNTRIES, 
  getCurrencyByCountry
} from './CurrencyConverter';

interface Expense {
  id: string;
  merchant: string;
  amount: number;
  date: string;
  category: string;
  status: 'pending' | 'approved' | 'reimbursed' | 'rejected';
  description?: string;
  receipt?: string;
  tags?: string[];
  employee?: string;
  department?: string;
  originalCurrency?: string;
}

interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'manager' | 'employee';
  department: string;
  avatar?: string;
  country?: string;
  preferredCurrency?: string;
}

const FinalSystem: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'expenses' | 'analytics' | 'settings'>('dashboard');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [sortBy, setSortBy] = useState<'date' | 'amount' | 'status'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [selectedExpense, setSelectedExpense] = useState<Expense | null>(null);
  const [selectedCountry, setSelectedCountry] = useState('US');
  const [preferredCurrency, setPreferredCurrency] = useState('USD');

  const handleAuth = (userData: { email: string; name: string; role: string }) => {
    const user: User = {
      id: '1',
      name: userData.name,
      email: userData.email,
      role: userData.role as 'admin' | 'manager' | 'employee',
      department: userData.role === 'admin' ? 'Management' : 'Engineering',
      country: 'US',
      preferredCurrency: 'USD'
    };
    setCurrentUser(user);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setCurrentUser(null);
  };

  useEffect(() => {
    if (currentUser?.country) {
      const currency = getCurrencyByCountry(currentUser.country);
      setPreferredCurrency(currency);
      setSelectedCountry(currentUser.country);
    }
  }, [currentUser]);

  // Mock data
  const expenses: Expense[] = [
    {
      id: '1',
      merchant: 'Starbucks Coffee',
      amount: 15.50,
      date: '2024-03-28',
      category: 'Meals & Entertainment',
      status: 'pending',
      description: 'Client meeting coffee',
      tags: ['client', 'meeting'],
      employee: 'John Doe',
      department: 'Engineering',
      originalCurrency: 'USD'
    },
    {
      id: '2',
      merchant: 'Uber Technologies',
      amount: 45.00,
      date: '2024-03-27',
      category: 'Travel',
      status: 'approved',
      description: 'Airport to hotel transfer',
      tags: ['travel', 'transport'],
      employee: 'John Doe',
      department: 'Engineering',
      originalCurrency: 'USD'
    },
    {
      id: '3',
      merchant: 'Amazon Web Services',
      amount: 89.99,
      date: '2024-03-26',
      category: 'Software & Tools',
      status: 'reimbursed',
      description: 'Development tools subscription',
      tags: ['software', 'development'],
      employee: 'John Doe',
      department: 'Engineering',
      originalCurrency: 'USD'
    },
    {
      id: '4',
      merchant: 'Office Depot',
      amount: 156.32,
      date: '2024-03-25',
      category: 'Office Supplies',
      status: 'rejected',
      description: 'Desk chair and monitor',
      tags: ['office', 'equipment'],
      employee: 'John Doe',
      department: 'Engineering',
      originalCurrency: 'USD'
    },
    {
      id: '5',
      merchant: 'Delta Airlines',
      amount: 342.75,
      date: '2024-03-24',
      category: 'Travel',
      status: 'pending',
      description: 'Conference travel',
      tags: ['conference', 'travel'],
      employee: 'John Doe',
      department: 'Engineering',
      originalCurrency: 'USD'
    }
  ];

  const categories = ['all', 'Meals & Entertainment', 'Travel', 'Software & Tools', 'Office Supplies', 'Transportation', 'Other'];
  const statuses = ['all', 'pending', 'approved', 'reimbursed', 'rejected'];

  const stats = {
    totalExpenses: expenses.reduce((sum, exp) => sum + exp.amount, 0),
    pendingExpenses: expenses.filter(exp => exp.status === 'pending').reduce((sum, exp) => sum + exp.amount, 0),
    approvedExpenses: expenses.filter(exp => exp.status === 'approved').reduce((sum, exp) => sum + exp.amount, 0),
    reimbursedExpenses: expenses.filter(exp => exp.status === 'reimbursed').reduce((sum, exp) => sum + exp.amount, 0),
    thisMonthExpenses: expenses.filter(exp => new Date(exp.date).getMonth() === new Date().getMonth()).reduce((sum, exp) => sum + exp.amount, 0),
    averageExpense: expenses.reduce((sum, exp) => sum + exp.amount, 0) / expenses.length
  };

  const getStatusBadge = (status: string) => {
    const baseClasses = "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium";
    switch (status) {
      case 'approved':
        return <span className={baseClasses + " bg-green-100 text-green-800"}>Approved</span>;
      case 'reimbursed':
        return <span className={baseClasses + " bg-blue-100 text-blue-800"}>Reimbursed</span>;
      case 'pending':
        return <span className={baseClasses + " bg-yellow-100 text-yellow-800"}>Pending</span>;
      case 'rejected':
        return <span className={baseClasses + " bg-red-100 text-red-800"}>Rejected</span>;
      default:
        return <span className={baseClasses + " bg-gray-100 text-gray-800"}>{status}</span>;
    }
  };

  const filteredAndSortedExpenses = expenses
    .filter(expense => {
      const matchesSearch = expense.merchant.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           expense.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           expense.tags?.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesCategory = filterCategory === 'all' || expense.category === filterCategory;
      const matchesStatus = filterStatus === 'all' || expense.status === filterStatus;
      return matchesSearch && matchesCategory && matchesStatus;
    })
    .sort((a, b) => {
      let comparison = 0;
      switch (sortBy) {
        case 'date':
          comparison = new Date(a.date).getTime() - new Date(b.date).getTime();
          break;
        case 'amount':
          comparison = a.amount - b.amount;
          break;
        case 'status':
          comparison = a.status.localeCompare(b.status);
          break;
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });

  const handleApproveExpense = (id: string) => {
    console.log('Approving expense:', id);
    alert('Expense approved successfully!');
  };

  const handleRejectExpense = (id: string) => {
    if (window.confirm('Are you sure you want to reject this expense?')) {
      console.log('Rejecting expense:', id);
      alert('Expense rejected successfully!');
    }
  };

  const handleDeleteExpense = (id: string) => {
    if (window.confirm('Are you sure you want to delete this expense?')) {
      console.log('Deleting expense:', id);
      alert('Expense deleted successfully!');
    }
  };

  const handleEditExpense = (expense: Expense) => {
    setSelectedExpense(expense);
    setIsModalOpen(true);
  };

  const handleCountryChange = (countryCode: string) => {
    setSelectedCountry(countryCode);
    const currency = getCurrencyByCountry(countryCode);
    setPreferredCurrency(currency);
    if (currentUser) {
      setCurrentUser({ ...currentUser, country: countryCode, preferredCurrency: currency });
    }
  };

  if (!isAuthenticated) {
    return <AuthSystem onAuth={handleAuth} />;
  }

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #f5f5dc 0%, #f5deb3 100%)' }}>
      {/* Premium Header */}
      <header style={{
        background: 'linear-gradient(135deg, #808000, #6b8e23)',
        color: 'white',
        boxShadow: '0 2px 8px rgba(139, 69, 19, 0.1)',
        position: 'sticky',
        top: 0,
        zIndex: 40
      }}>
        <div style={{ maxWidth: '80rem', margin: '0 auto', padding: '0 1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: '4rem' }}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: '0 1.5rem 0 0' }}>ODDO</h1>
              <nav style={{ display: 'flex', gap: '0.5rem' }}>
                {[
                  { id: 'dashboard', label: 'Dashboard', icon: HomeIcon },
                  { id: 'expenses', label: 'Expenses', icon: ReceiptPercentIcon },
                  { id: 'analytics', label: 'Analytics', icon: ChartBarIcon },
                  { id: 'settings', label: 'Settings', icon: Cog6ToothIcon }
                ].map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as any)}
                      style={{
                        color: activeTab === tab.id ? 'white' : 'rgba(255, 255, 255, 0.7)',
                        fontWeight: '500',
                        padding: '0.5rem 1rem',
                        borderRadius: '6px',
                        background: activeTab === tab.id ? 'rgba(255, 255, 255, 0.2)' : 'transparent',
                        cursor: 'pointer',
                        border: 'none',
                        fontSize: '14px',
                        transition: 'all 0.3s ease',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem'
                      }}
                    >
                      <Icon style={{ height: '18px', width: '18px' }} />
                      {tab.label}
                    </button>
                  );
                })}
              </nav>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              {/* Currency Display */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', backgroundColor: 'rgba(255, 255, 255, 0.1)', borderRadius: '6px' }}>
                <GlobeAltIcon style={{ height: '16px', width: '16px' }} />
                <span style={{ fontSize: '14px' }}>
                  {COUNTRIES.find(c => c.code === selectedCountry)?.flag} {preferredCurrency}
                </span>
              </div>
              
              <button style={{ color: 'white', padding: '0.5rem' }}>
                <MagnifyingGlassIcon style={{ height: '20px', width: '20px' }} />
              </button>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '14px' }}>{currentUser?.name || 'User'}</span>
                <div style={{ width: '32px', height: '32px', backgroundColor: '#9acd32', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ color: 'white', fontSize: '12px', fontWeight: 'bold' }}>{currentUser?.name?.split(' ').map(n => n[0]).join('') || 'U'}</span>
                </div>
                <button
                  onClick={handleLogout}
                  style={{ color: 'white', padding: '0.5rem' }}
                  title="Logout"
                >
                  <ArrowRightOnRectangleIcon style={{ height: '20px', width: '20px' }} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main style={{ maxWidth: '80rem', margin: '0 auto', padding: '2rem 1rem' }}>
        {activeTab === 'dashboard' && (
          <div>
            {/* Stats Overview */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
              <div style={{
                background: 'linear-gradient(145deg, #ffffff, #f8f8f8)',
                border: '1px solid #87a96b',
                borderRadius: '12px',
                padding: '1.5rem',
                boxShadow: '0 4px 6px rgba(135, 169, 107, 0.1)',
                transition: 'all 0.3s ease'
              }}>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <div style={{ backgroundColor: '#808000', borderRadius: '8px', padding: '12px', marginRight: '1rem' }}>
                    <ReceiptPercentIcon style={{ height: '24px', width: '24px', color: 'white' }} />
                  </div>
                  <div>
                    <p style={{ fontSize: '14px', fontWeight: '500', color: '#8b4513', margin: '0 0 4px 0' }}>Total Expenses</p>
                    <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#808000', margin: 0 }}>
                      {formatCurrency(stats.totalExpenses, preferredCurrency)}
                    </p>
                  </div>
                </div>
              </div>

              <div style={{
                background: 'linear-gradient(145deg, #ffffff, #f8f8f8)',
                border: '1px solid #8b4513',
                borderRadius: '12px',
                padding: '1.5rem',
                boxShadow: '0 4px 6px rgba(139, 69, 19, 0.1)',
                transition: 'all 0.3s ease'
              }}>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <div style={{ backgroundColor: '#8b4513', borderRadius: '8px', padding: '12px', marginRight: '1rem' }}>
                    <ClockIcon style={{ height: '24px', width: '24px', color: 'white' }} />
                  </div>
                  <div>
                    <p style={{ fontSize: '14px', fontWeight: '500', color: '#8b4513', margin: '0 0 4px 0' }}>Pending</p>
                    <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#8b4513', margin: 0 }}>
                      {formatCurrency(stats.pendingExpenses, preferredCurrency)}
                    </p>
                  </div>
                </div>
              </div>

              <div style={{
                background: 'linear-gradient(145deg, #ffffff, #f8f8f8)',
                border: '1px solid #9acd32',
                borderRadius: '12px',
                padding: '1.5rem',
                boxShadow: '0 4px 6px rgba(154, 205, 50, 0.1)',
                transition: 'all 0.3s ease'
              }}>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <div style={{ backgroundColor: '#9acd32', borderRadius: '8px', padding: '12px', marginRight: '1rem' }}>
                    <CheckCircleIcon style={{ height: '24px', width: '24px', color: 'white' }} />
                  </div>
                  <div>
                    <p style={{ fontSize: '14px', fontWeight: '500', color: '#8b4513', margin: '0 0 4px 0' }}>Approved</p>
                    <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#9acd32', margin: 0 }}>
                      {formatCurrency(stats.approvedExpenses, preferredCurrency)}
                    </p>
                  </div>
                </div>
              </div>

              <div style={{
                background: 'linear-gradient(145deg, #ffffff, #f8f8f8)',
                border: '1px solid #3b82f6',
                borderRadius: '12px',
                padding: '1.5rem',
                boxShadow: '0 4px 6px rgba(59, 130, 246, 0.1)',
                transition: 'all 0.3s ease'
              }}>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <div style={{ backgroundColor: '#3b82f6', borderRadius: '8px', padding: '12px', marginRight: '1rem' }}>
                    <BanknotesIcon style={{ height: '24px', width: '24px', color: 'white' }} />
                  </div>
                  <div>
                    <p style={{ fontSize: '14px', fontWeight: '500', color: '#8b4513', margin: '0 0 4px 0' }}>Reimbursed</p>
                    <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#3b82f6', margin: 0 }}>
                      {formatCurrency(stats.reimbursedExpenses, preferredCurrency)}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
              <button
                onClick={() => setIsModalOpen(true)}
                style={{
                  background: 'linear-gradient(135deg, #808000, #6b8e23)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '1.5rem',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  boxShadow: '0 4px 6px rgba(128, 128, 0, 0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem'
                }}
              >
                <PlusIcon style={{ height: '24px', width: '24px' }} />
                Submit New Expense
              </button>
              
              <button
                style={{
                  background: 'linear-gradient(135deg, #8b4513, #654321)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '1.5rem',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  boxShadow: '0 4px 6px rgba(139, 69, 19, 0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem'
                }}
              >
                <DocumentTextIcon style={{ height: '24px', width: '24px' }} />
                Generate Report
              </button>
            </div>
          </div>
        )}

        {activeTab === 'expenses' && (
          <div>
            {/* Search and Filters */}
            <div style={{
              background: 'white',
              borderRadius: '12px',
              padding: '1.5rem',
              marginBottom: '2rem',
              border: '1px solid #87a96b',
              boxShadow: '0 4px 6px rgba(139, 69, 19, 0.1)'
            }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                <div style={{ position: 'relative' }}>
                  <MagnifyingGlassIcon style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', height: '20px', width: '20px', color: '#8b4513' }} />
                  <input
                    type="text"
                    placeholder="Search expenses..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '12px 16px 12px 44px',
                      border: '2px solid #87a96b',
                      borderRadius: '8px',
                      fontSize: '14px',
                      outline: 'none',
                      backgroundColor: '#f5f5dc',
                      color: '#8b4513'
                    }}
                  />
                </div>
                
                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  style={{
                    padding: '12px 16px',
                    border: '2px solid #87a96b',
                    borderRadius: '8px',
                    fontSize: '14px',
                    backgroundColor: '#f5f5dc',
                    color: '#8b4513',
                    cursor: 'pointer'
                  }}
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
                
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  style={{
                    padding: '12px 16px',
                    border: '2px solid #87a96b',
                    borderRadius: '8px',
                    fontSize: '14px',
                    backgroundColor: '#f5f5dc',
                    color: '#8b4513',
                    cursor: 'pointer'
                  }}
                >
                  {statuses.map(status => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
                
                <select
                  value={`${sortBy}-${sortOrder}`}
                  onChange={(e) => {
                    const [sort, order] = e.target.value.split('-');
                    setSortBy(sort as any);
                    setSortOrder(order as any);
                  }}
                  style={{
                    padding: '12px 16px',
                    border: '2px solid #87a96b',
                    borderRadius: '8px',
                    fontSize: '14px',
                    backgroundColor: '#f5f5dc',
                    color: '#8b4513',
                    cursor: 'pointer'
                  }}
                >
                  <option value="date-desc">Date (Newest)</option>
                  <option value="date-asc">Date (Oldest)</option>
                  <option value="amount-desc">Amount (High to Low)</option>
                  <option value="amount-asc">Amount (Low to High)</option>
                </select>
              </div>
            </div>

            {/* Expenses Table */}
            <div style={{
              background: 'white',
              borderRadius: '12px',
              overflow: 'hidden',
              boxShadow: '0 4px 6px rgba(139, 69, 19, 0.1)'
            }}>
              <div style={{ backgroundColor: '#808000', padding: '1rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 style={{ fontSize: '1.125rem', fontWeight: '600', color: 'white', margin: 0 }}>Expenses ({filteredAndSortedExpenses.length})</h2>
                <button
                  onClick={() => setIsModalOpen(true)}
                  style={{
                    background: 'rgba(255, 255, 255, 0.2)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    padding: '8px 16px',
                    fontSize: '14px',
                    fontWeight: '500',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}
                >
                  <PlusIcon style={{ height: '16px', width: '16px' }} />
                  Add Expense
                </button>
              </div>
              
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#808000' }}>
                      <th style={{ padding: '1rem', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: 'white', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Date</th>
                      <th style={{ padding: '1rem', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: 'white', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Merchant</th>
                      <th style={{ padding: '1rem', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: 'white', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Category</th>
                      <th style={{ padding: '1rem', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: 'white', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Amount</th>
                      <th style={{ padding: '1rem', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: 'white', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Status</th>
                      <th style={{ padding: '1rem', textAlign: 'center', fontSize: '12px', fontWeight: '600', color: 'white', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAndSortedExpenses.map((expense) => (
                      <tr key={expense.id} style={{ borderBottom: '1px solid #f5deb3', transition: 'background-color 0.3s ease' }}>
                        <td style={{ padding: '1rem', fontSize: '14px', color: '#8b4513', whiteSpace: 'nowrap' }}>
                          {new Date(expense.date).toLocaleDateString()}
                        </td>
                        <td style={{ padding: '1rem' }}>
                          <div>
                            <div style={{ fontSize: '14px', fontWeight: '500', color: '#8b4513', marginBottom: '4px' }}>{expense.merchant}</div>
                            {expense.description && (
                              <div style={{ fontSize: '12px', color: '#6b8e23' }}>{expense.description}</div>
                            )}
                          </div>
                        </td>
                        <td style={{ padding: '1rem', fontSize: '14px', color: '#8b4513' }}>
                          {expense.category}
                        </td>
                        <td style={{ padding: '1rem', fontSize: '14px', fontWeight: '500', color: '#8b4513' }}>
                          {formatCurrency(expense.amount, preferredCurrency)}
                        </td>
                        <td style={{ padding: '1rem' }}>
                          {getStatusBadge(expense.status)}
                        </td>
                        <td style={{ padding: '1rem', textAlign: 'center' }}>
                          <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                            <button
                              onClick={() => handleEditExpense(expense)}
                              style={{ color: '#808000', background: 'none', border: 'none', cursor: 'pointer', padding: '4px', borderRadius: '4px' }}
                              title="Edit"
                            >
                              <PencilIcon style={{ height: '16px', width: '16px' }} />
                            </button>
                            
                            {/* Approval/Rejection buttons for managers and admins */}
                            {(currentUser?.role === 'manager' || currentUser?.role === 'admin') && expense.status === 'pending' && (
                              <>
                                <button
                                  onClick={() => handleApproveExpense(expense.id)}
                                  style={{ color: '#10b981', background: 'none', border: 'none', cursor: 'pointer', padding: '4px', borderRadius: '4px' }}
                                  title="Approve"
                                >
                                  <HandThumbUpIcon style={{ height: '16px', width: '16px' }} />
                                </button>
                                <button
                                  onClick={() => handleRejectExpense(expense.id)}
                                  style={{ color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer', padding: '4px', borderRadius: '4px' }}
                                  title="Reject"
                                >
                                  <HandThumbDownIcon style={{ height: '16px', width: '16px' }} />
                                </button>
                              </>
                            )}
                            
                            <button
                              onClick={() => handleDeleteExpense(expense.id)}
                              style={{ color: '#dc2626', background: 'none', border: 'none', cursor: 'pointer', padding: '4px', borderRadius: '4px' }}
                              title="Delete"
                            >
                              <TrashIcon style={{ height: '16px', width: '16px' }} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div style={{
            background: 'white',
            borderRadius: '12px',
            padding: '2rem',
            border: '1px solid #87a96b',
            boxShadow: '0 4px 6px rgba(139, 69, 19, 0.1)'
          }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: '600', color: '#808000', marginBottom: '2rem' }}>Settings</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
              <div>
                <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: '#8b4513', marginBottom: '1rem' }}>Profile Settings</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#8b4513', marginBottom: '0.5rem' }}>Name</label>
                    <input
                      type="text"
                      defaultValue={currentUser?.name || ''}
                      style={{
                        width: '100%',
                        padding: '12px',
                        border: '2px solid #87a96b',
                        borderRadius: '8px',
                        fontSize: '14px',
                        backgroundColor: '#f5f5dc',
                        color: '#8b4513'
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#8b4513', marginBottom: '0.5rem' }}>Email</label>
                    <input
                      type="email"
                      defaultValue={currentUser?.email || ''}
                      style={{
                        width: '100%',
                        padding: '12px',
                        border: '2px solid #87a96b',
                        borderRadius: '8px',
                        fontSize: '14px',
                        backgroundColor: '#f5f5dc',
                        color: '#8b4513'
                      }}
                    />
                  </div>
                </div>
              </div>
              
              <div>
                <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: '#8b4513', marginBottom: '1rem' }}>Currency Settings</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#8b4513', marginBottom: '0.5rem' }}>Country</label>
                    <select
                      value={selectedCountry}
                      onChange={(e) => handleCountryChange(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '12px',
                        border: '2px solid #87a96b',
                        borderRadius: '8px',
                        fontSize: '14px',
                        backgroundColor: '#f5f5dc',
                        color: '#8b4513',
                        cursor: 'pointer'
                      }}
                    >
                      {COUNTRIES.map(country => (
                        <option key={country.code} value={country.code}>
                          {country.flag} {country.name} ({country.currency})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#8b4513', marginBottom: '0.5rem' }}>Preferred Currency</label>
                    <div style={{
                      padding: '12px',
                      border: '2px solid #87a96b',
                      borderRadius: '8px',
                      fontSize: '14px',
                      backgroundColor: '#f5f5dc',
                      color: '#8b4513'
                    }}>
                      {COUNTRIES.find(c => c.code === selectedCountry)?.flag} {preferredCurrency}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'analytics' && (
          <div style={{
            background: 'white',
            borderRadius: '12px',
            padding: '2rem',
            border: '1px solid #87a96b',
            boxShadow: '0 4px 6px rgba(139, 69, 19, 0.1)'
          }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: '600', color: '#808000', marginBottom: '2rem' }}>Analytics Dashboard</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
              <div style={{
                background: 'linear-gradient(135deg, #808000, #6b8e23)',
                color: 'white',
                padding: '1.5rem',
                borderRadius: '12px',
                textAlign: 'center'
              }}>
                <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem' }}>Total Spent</h3>
                <p style={{ fontSize: '2rem', fontWeight: 'bold', margin: 0 }}>
                  {formatCurrency(stats.totalExpenses, preferredCurrency)}
                </p>
              </div>
              
              <div style={{
                background: 'linear-gradient(135deg, #8b4513, #654321)',
                color: 'white',
                padding: '1.5rem',
                borderRadius: '12px',
                textAlign: 'center'
              }}>
                <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem' }}>Average Expense</h3>
                <p style={{ fontSize: '2rem', fontWeight: 'bold', margin: 0 }}>
                  {formatCurrency(stats.averageExpense, preferredCurrency)}
                </p>
              </div>
              
              <div style={{
                background: 'linear-gradient(135deg, #9acd32, #6b8e23)',
                color: 'white',
                padding: '1.5rem',
                borderRadius: '12px',
                textAlign: 'center'
              }}>
                <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem' }}>This Month</h3>
                <p style={{ fontSize: '2rem', fontWeight: 'bold', margin: 0 }}>
                  {formatCurrency(stats.thisMonthExpenses, preferredCurrency)}
                </p>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Floating Action Button */}
      <button
        onClick={() => setIsModalOpen(true)}
        style={{
          position: 'fixed',
          bottom: '1.5rem',
          right: '1.5rem',
          background: 'linear-gradient(135deg, #808000, #6b8e23)',
          color: 'white',
          border: 'none',
          borderRadius: '50%',
          width: '56px',
          height: '56px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 12px rgba(128, 128, 0, 0.3)',
          cursor: 'pointer',
          transition: 'all 0.3s ease',
          zIndex: 30
        }}
      >
        <PlusIcon style={{ height: '24px', width: '24px' }} />
      </button>

      {/* Simple Modal */}
      {isModalOpen && (
        <div style={{
          position: 'fixed',
          top: 0,
          right: 0,
          bottom: 0,
          left: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 50
        }}>
          <div style={{
            background: 'white',
            borderRadius: '16px',
            boxShadow: '0 20px 40px rgba(139, 69, 19, 0.2)',
            border: '1px solid #a0522d',
            width: '100%',
            maxWidth: '500px',
            maxHeight: '90vh',
            overflow: 'hidden'
          }}>
            {/* Header */}
            <div style={{
              background: 'linear-gradient(135deg, #808000, #6b8e23)',
              color: 'white',
              padding: '1.5rem',
              borderRadius: '16px 16px 0 0'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: '600', margin: 0 }}>
                  {selectedExpense ? 'Edit Expense' : 'New Expense'}
                </h2>
                <button
                  onClick={() => {
                    setIsModalOpen(false);
                    setSelectedExpense(null);
                  }}
                  style={{ background: 'none', border: 'none', color: 'white', fontSize: '1.25rem', cursor: 'pointer' }}
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Content */}
            <div style={{ padding: '1.5rem' }}>
              <div style={{ display: 'grid', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#8b4513', marginBottom: '0.5rem' }}>Merchant</label>
                  <input
                    type="text"
                    defaultValue={selectedExpense?.merchant || ''}
                    placeholder="e.g., Starbucks"
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '2px solid #87a96b',
                      borderRadius: '8px',
                      fontSize: '14px',
                      backgroundColor: '#f5f5dc',
                      color: '#8b4513'
                    }}
                  />
                </div>
                
                <div>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#8b4513', marginBottom: '0.5rem' }}>Amount ({preferredCurrency})</label>
                  <input
                    type="number"
                    step="0.01"
                    defaultValue={selectedExpense ? convertCurrency(selectedExpense.amount, 'USD', preferredCurrency) : ''}
                    placeholder="0.00"
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '2px solid #87a96b',
                      borderRadius: '8px',
                      fontSize: '14px',
                      backgroundColor: '#f5f5dc',
                      color: '#8b4513'
                    }}
                  />
                </div>
                
                <div>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#8b4513', marginBottom: '0.5rem' }}>Category</label>
                  <select
                    defaultValue={selectedExpense?.category || 'Meals & Entertainment'}
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '2px solid #87a96b',
                      borderRadius: '8px',
                      fontSize: '14px',
                      backgroundColor: '#f5f5dc',
                      color: '#8b4513',
                      cursor: 'pointer'
                    }}
                  >
                    <option value="Meals & Entertainment">Meals & Entertainment</option>
                    <option value="Travel">Travel</option>
                    <option value="Software & Tools">Software & Tools</option>
                    <option value="Office Supplies">Office Supplies</option>
                    <option value="Transportation">Transportation</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                
                <div>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#8b4513', marginBottom: '0.5rem' }}>Date</label>
                  <input
                    type="date"
                    defaultValue={selectedExpense?.date || ''}
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '2px solid #87a96b',
                      borderRadius: '8px',
                      fontSize: '14px',
                      backgroundColor: '#f5f5dc',
                      color: '#8b4513'
                    }}
                  />
                </div>
                
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#8b4513', marginBottom: '0.5rem' }}>Description</label>
                  <textarea
                    defaultValue={selectedExpense?.description || ''}
                    placeholder="Add any additional notes..."
                    rows={3}
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '2px solid #87a96b',
                      borderRadius: '8px',
                      fontSize: '14px',
                      backgroundColor: '#f5f5dc',
                      color: '#8b4513',
                      resize: 'vertical'
                    }}
                  />
                </div>
              </div>

              {/* Submit Button */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
                <button
                  onClick={() => {
                    console.log('Saving expense...');
                    setIsModalOpen(false);
                    setSelectedExpense(null);
                  }}
                  style={{
                    background: 'linear-gradient(135deg, #808000, #6b8e23)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '12px 24px',
                    fontWeight: '600',
                    fontSize: '14px',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}
                >
                  <CheckCircleIcon style={{ height: '16px', width: '16px' }} />
                  {selectedExpense ? 'Update Expense' : 'Submit Expense'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FinalSystem;
