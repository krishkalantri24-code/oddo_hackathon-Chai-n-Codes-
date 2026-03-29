import React, { useState } from 'react';
import { 
  PlusIcon,
  ReceiptPercentIcon,
  CreditCardIcon,
  ChartBarIcon,
  UserGroupIcon,
  ArrowTrendingUpIcon,
  CalendarIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon
} from '@heroicons/react/24/outline';

interface QuickStats {
  totalExpenses: number;
  pendingReimbursements: number;
  thisMonthSpending: number;
  lastMonthSpending: number;
}

interface RecentExpense {
  id: string;
  merchant: string;
  amount: number;
  currency: string;
  date: string;
  category: string;
  status: 'pending' | 'approved' | 'reimbursed';
}

const PremiumDashboard: React.FC<{ onNewExpense?: () => void }> = ({ onNewExpense }) => {
  const [activeTab, setActiveTab] = useState<'expenses' | 'analytics' | 'team'>('expenses');

  const stats: QuickStats = {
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
      currency: 'USD',
      date: '2024-03-28',
      category: 'Meals & Entertainment',
      status: 'pending'
    },
    {
      id: '2',
      merchant: 'Uber',
      amount: 45.00,
      currency: 'USD',
      date: '2024-03-27',
      category: 'Travel',
      status: 'approved'
    },
    {
      id: '3',
      merchant: 'Amazon',
      amount: 89.99,
      currency: 'USD',
      date: '2024-03-26',
      category: 'Office Supplies',
      status: 'reimbursed'
    }
  ];

  const formatCurrency = (amount: number, currency: string = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
    }).format(amount);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return <span className="premium-badge premium-badge-success">Approved</span>;
      case 'reimbursed':
        return <span className="premium-badge premium-badge-info">Reimbursed</span>;
      case 'pending':
        return <span className="premium-badge premium-badge-warning">Pending</span>;
      default:
        return <span className="premium-badge premium-badge-info">{status}</span>;
    }
  };

  const spendingTrend = ((stats.thisMonthSpending - stats.lastMonthSpending) / stats.lastMonthSpending) * 100;

  return (
    <div className="min-h-screen">
      {/* Premium Header */}
      <header className="premium-nav">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <h1 className="text-3xl font-bold text-olive-green">ODDO</h1>
              </div>
              <nav className="hidden md:flex ml-10 space-x-2">
                <button
                  onClick={() => setActiveTab('expenses')}
                  className={`premium-nav-item ${activeTab === 'expenses' ? 'active' : ''}`}
                >
                  Expenses
                </button>
                <button
                  onClick={() => setActiveTab('analytics')}
                  className={`premium-nav-item ${activeTab === 'analytics' ? 'active' : ''}`}
                >
                  Analytics
                </button>
                <button
                  onClick={() => setActiveTab('team')}
                  className={`premium-nav-item ${activeTab === 'team' ? 'active' : ''}`}
                >
                  Team
                </button>
              </nav>
            </div>
            <div className="flex items-center space-x-4">
              <button className="text-wood-brown hover:text-olive-green p-2">
                <ClockIcon className="h-5 w-5" />
              </button>
              <div className="w-10 h-10 bg-olive-green rounded-full flex items-center justify-center">
                <span className="text-white text-sm font-bold">JD</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Premium Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="premium-stat-card">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-olive-green rounded-lg p-3">
                <ReceiptPercentIcon className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-wood-brown">Total Expenses</p>
                <p className="text-2xl font-bold text-olive-green">{formatCurrency(stats.totalExpenses)}</p>
              </div>
            </div>
          </div>

          <div className="premium-stat-card">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-wood-brown rounded-lg p-3">
                <ClockIcon className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-wood-brown">Pending</p>
                <p className="text-2xl font-bold text-wood-brown">{formatCurrency(stats.pendingReimbursements)}</p>
              </div>
            </div>
          </div>

          <div className="premium-stat-card">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-sage rounded-lg p-3">
                <CreditCardIcon className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-wood-brown">This Month</p>
                <p className="text-2xl font-bold text-sage">{formatCurrency(stats.thisMonthSpending)}</p>
              </div>
            </div>
          </div>

          <div className="premium-stat-card">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-moss rounded-lg p-3">
                <ArrowTrendingUpIcon className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-wood-brown">vs Last Month</p>
                <p className={`text-2xl font-bold ${spendingTrend < 0 ? 'text-sage' : 'text-wood-brown'}`}>
                  {spendingTrend < 0 ? '-' : '+'}{Math.abs(spendingTrend).toFixed(1)}%
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="mb-8">
          <button
            onClick={onNewExpense}
            className="premium-btn"
          >
            <PlusIcon className="h-5 w-5 mr-2" />
            New Expense
          </button>
        </div>

        {/* Premium Recent Expenses Table */}
        <div className="premium-table">
          <div className="px-6 py-4 bg-olive-green">
            <h2 className="text-lg font-semibold text-white">Recent Expenses</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-olive-green">
                  <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                    Merchant
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-white uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-beige">
                {recentExpenses.map((expense) => (
                  <tr key={expense.id} className="hover:bg-cream transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-wood-brown">
                      {new Date(expense.date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-wood-brown">{expense.merchant}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-wood-brown">
                      {expense.category}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-wood-brown">
                      {formatCurrency(expense.amount, expense.currency)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(expense.status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button className="text-olive-green hover:text-olive-green-light font-medium">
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
          <div className="mt-8 premium-card p-6">
            <h3 className="text-xl font-semibold text-olive-green mb-4">Analytics Overview</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-cream p-4 rounded-lg">
                <h4 className="font-medium text-wood-brown mb-2">Monthly Trend</h4>
                <div className="h-32 bg-gradient-to-r from-olive-green to-sage rounded-lg flex items-center justify-center">
                  <span className="text-white font-medium">Chart Placeholder</span>
                </div>
              </div>
              <div className="bg-cream p-4 rounded-lg">
                <h4 className="font-medium text-wood-brown mb-2">Category Breakdown</h4>
                <div className="h-32 bg-gradient-to-r from-wood-brown to-wood-brown-light rounded-lg flex items-center justify-center">
                  <span className="text-white font-medium">Chart Placeholder</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'team' && (
          <div className="mt-8 premium-card p-6">
            <h3 className="text-xl font-semibold text-olive-green mb-4">Team Overview</h3>
            <div className="text-center py-8">
              <UserGroupIcon className="h-16 w-16 text-wood-brown mx-auto mb-4" />
              <p className="text-wood-brown">Team management features coming soon</p>
            </div>
          </div>
        )}
      </main>

      {/* Premium Floating Action Button */}
      <button
        onClick={onNewExpense}
        className="premium-fab fixed bottom-6 right-6"
      >
        <PlusIcon className="h-6 w-6" />
      </button>
    </div>
  );
};

export default PremiumDashboard;
