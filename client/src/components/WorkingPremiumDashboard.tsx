import React, { useState } from 'react';
import { PlusIcon, ReceiptPercentIcon, ClockIcon, CheckCircleIcon } from '@heroicons/react/24/outline';

interface RecentExpense {
  id: string;
  merchant: string;
  amount: number;
  date: string;
  status: 'pending' | 'approved' | 'reimbursed';
}

const WorkingPremiumDashboard: React.FC<{ onNewExpense?: () => void }> = ({ onNewExpense }) => {
  const [activeTab, setActiveTab] = useState<'expenses' | 'analytics' | 'team'>('expenses');

  const stats = {
    totalExpenses: 1247.89,
    pendingReimbursements: 456.32,
    thisMonthSpending: 892.15,
    lastMonthSpending: 1245.67
  };

  const recentExpenses: RecentExpense[] = [
    {
      id: '1',
      merchant: 'Blue Bottle Coffee',
      amount: 15.50,
      date: '2024-03-28',
      status: 'pending'
    },
    {
      id: '2',
      merchant: 'Uber',
      amount: 45.00,
      date: '2024-03-27',
      status: 'approved'
    },
    {
      id: '3',
      merchant: 'Amazon',
      amount: 89.99,
      date: '2024-03-26',
      status: 'reimbursed'
    }
  ];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const getStatusBadge = (status: string) => {
    const baseClasses = "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium";
    switch (status) {
      case 'approved':
        return <span className={`${baseClasses} bg-green-100 text-green-800`}>Approved</span>;
      case 'reimbursed':
        return <span className={`${baseClasses} bg-blue-100 text-blue-800`}>Reimbursed</span>;
      case 'pending':
        return <span className={`${baseClasses} bg-yellow-100 text-yellow-800`}>Pending</span>;
      default:
        return <span className={`${baseClasses} bg-gray-100 text-gray-800`}>{status}</span>;
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #f5f5dc 0%, #f5deb3 100%)' }}>
      {/* Header */}
      <header style={{
        background: 'linear-gradient(135deg, #f5f5dc, #f5deb3)',
        borderBottom: '2px solid #8b4513',
        boxShadow: '0 2px 8px rgba(139, 69, 19, 0.1)'
      }}>
        <div style={{ maxWidth: '80rem', margin: '0 auto', padding: '0 1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: '4rem' }}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <h1 style={{ fontSize: '2rem', fontWeight: 'bold', color: '#808000' }}>ODDO</h1>
              <nav style={{ display: 'none', marginLeft: '2.5rem' }} className="md:flex space-x-2">
                {['expenses', 'analytics', 'team'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab as any)}
                    style={{
                      color: activeTab === tab ? 'white' : '#8b4513',
                      fontWeight: '500',
                      padding: '8px 16px',
                      borderRadius: '6px',
                      background: activeTab === tab ? '#808000' : 'transparent',
                      cursor: 'pointer',
                      border: 'none',
                      fontSize: '14px',
                      transition: 'all 0.3s ease'
                    }}
                  >
                    {tab.charAt(0).toUpperCase() + tab.slice(1)}
                  </button>
                ))}
              </nav>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ width: '40px', height: '40px', backgroundColor: '#808000', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ color: 'white', fontSize: '14px', fontWeight: 'bold' }}>JD</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main style={{ maxWidth: '80rem', margin: '0 auto', padding: '2rem 1rem' }}>
        {/* Stats Cards */}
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
                <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#808000', margin: 0 }}>{formatCurrency(stats.totalExpenses)}</p>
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
                <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#8b4513', margin: 0 }}>{formatCurrency(stats.pendingReimbursements)}</p>
              </div>
            </div>
          </div>

          <div style={{
            background: 'linear-gradient(145deg, #ffffff, #f8f8f8)',
            border: '1px solid #87a96b',
            borderRadius: '12px',
            padding: '1.5rem',
            boxShadow: '0 4px 6px rgba(135, 169, 107, 0.1)',
            transition: 'all 0.3s ease'
          }}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <div style={{ backgroundColor: '#87a96b', borderRadius: '8px', padding: '12px', marginRight: '1rem' }}>
                <CheckCircleIcon style={{ height: '24px', width: '24px', color: 'white' }} />
              </div>
              <div>
                <p style={{ fontSize: '14px', fontWeight: '500', color: '#8b4513', margin: '0 0 4px 0' }}>This Month</p>
                <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#87a96b', margin: 0 }}>{formatCurrency(stats.thisMonthSpending)}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div style={{ marginBottom: '2rem' }}>
          <button
            onClick={onNewExpense}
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
              boxShadow: '0 2px 4px rgba(128, 128, 0, 0.2)',
              display: 'inline-flex',
              alignItems: 'center'
            }}
          >
            <PlusIcon style={{ height: '20px', width: '20px', marginRight: '8px' }} />
            New Expense
          </button>
        </div>

        {/* Recent Expenses Table */}
        <div style={{
          background: 'white',
          borderRadius: '12px',
          overflow: 'hidden',
          boxShadow: '0 4px 6px rgba(139, 69, 19, 0.1)'
        }}>
          <div style={{ backgroundColor: '#808000', padding: '1rem 1.5rem' }}>
            <h2 style={{ fontSize: '1.125rem', fontWeight: '600', color: 'white', margin: 0 }}>Recent Expenses</h2>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ backgroundColor: '#808000' }}>
                  <th style={{ padding: '1rem', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: 'white', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Date</th>
                  <th style={{ padding: '1rem', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: 'white', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Merchant</th>
                  <th style={{ padding: '1rem', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: 'white', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Amount</th>
                  <th style={{ padding: '1rem', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: 'white', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Status</th>
                  <th style={{ padding: '1rem', textAlign: 'right', fontSize: '12px', fontWeight: '600', color: 'white', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {recentExpenses.map((expense) => (
                  <tr key={expense.id} style={{ borderBottom: '1px solid #f5deb3', transition: 'background-color 0.3s ease' }}>
                    <td style={{ padding: '1rem', fontSize: '14px', color: '#8b4513', whiteSpace: 'nowrap' }}>
                      {new Date(expense.date).toLocaleDateString()}
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <div style={{ fontSize: '14px', fontWeight: '500', color: '#8b4513' }}>{expense.merchant}</div>
                    </td>
                    <td style={{ padding: '1rem', fontSize: '14px', fontWeight: '500', color: '#8b4513' }}>
                      {formatCurrency(expense.amount)}
                    </td>
                    <td style={{ padding: '1rem' }}>
                      {getStatusBadge(expense.status)}
                    </td>
                    <td style={{ padding: '1rem', textAlign: 'right' }}>
                      <button style={{ color: '#808000', fontWeight: '500', fontSize: '14px', background: 'none', border: 'none', cursor: 'pointer' }}>
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'analytics' && (
          <div style={{ marginTop: '2rem', background: 'white', borderRadius: '12px', padding: '1.5rem', border: '1px solid #87a96b' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#808000', marginBottom: '1rem' }}>Analytics Overview</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
              <div style={{ backgroundColor: '#f5f5dc', padding: '1rem', borderRadius: '8px' }}>
                <h4 style={{ fontWeight: '500', color: '#8b4513', marginBottom: '8px' }}>Monthly Trend</h4>
                <div style={{ height: '128px', background: 'linear-gradient(135deg, #808000, #87a96b)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ color: 'white', fontWeight: '500' }}>Chart Placeholder</span>
                </div>
              </div>
              <div style={{ backgroundColor: '#f5f5dc', padding: '1rem', borderRadius: '8px' }}>
                <h4 style={{ fontWeight: '500', color: '#8b4513', marginBottom: '8px' }}>Category Breakdown</h4>
                <div style={{ height: '128px', background: 'linear-gradient(135deg, #8b4513, #a0522d)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ color: 'white', fontWeight: '500' }}>Chart Placeholder</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'team' && (
          <div style={{ marginTop: '2rem', background: 'white', borderRadius: '12px', padding: '1.5rem', border: '1px solid #87a96b' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#808000', marginBottom: '1rem' }}>Team Overview</h3>
            <div style={{ textAlign: 'center', padding: '2rem' }}>
              <p style={{ color: '#8b4513' }}>Team management features coming soon</p>
            </div>
          </div>
        )}
      </main>

      {/* Floating Action Button */}
      <button
        onClick={onNewExpense}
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
          transition: 'all 0.3s ease'
        }}
      >
        <PlusIcon style={{ height: '24px', width: '24px' }} />
      </button>
    </div>
  );
};

export default WorkingPremiumDashboard;
