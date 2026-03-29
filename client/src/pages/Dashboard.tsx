import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { expensesAPI } from '../services/api';
import { formatCurrency } from '../components/CurrencyConverter';

interface DashboardStats {
  totalExpenses: number;
  pendingExpenses: number;
  approvedExpenses: number;
  rejectedExpenses: number;
  totalAmount: number;
  pendingAmount: number;
  approvedAmount: number;
  rejectedAmount: number;
  monthlyTrend: number;
  averageExpense: number;
}

interface RecentExpense {
  _id: string;
  title: string;
  amount: number;
  currency: string;
  category: string;
  status: 'pending' | 'approved' | 'rejected';
  submittedAt: string;
  employee: {
    firstName: string;
    lastName: string;
  };
}

interface ChartData {
  month: string;
  amount: number;
  count: number;
}

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentExpenses, setRecentExpenses] = useState<RecentExpense[]>([]);
  const [chartData, setChartData] = useState<ChartData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch expenses for stats
      const expensesResponse = await expensesAPI.getAll({ limit: 1000 });
      const expenses = expensesResponse.data.expenses || expensesResponse.data || [];

      // Calculate stats
      const dashboardStats: DashboardStats = {
        totalExpenses: expenses.length,
        pendingExpenses: expenses.filter((e: any) => e.status === 'pending').length,
        approvedExpenses: expenses.filter((e: any) => e.status === 'approved').length,
        rejectedExpenses: expenses.filter((e: any) => e.status === 'rejected').length,
        totalAmount: expenses.reduce((sum: number, e: any) => sum + (e.amountInDefaultCurrency || e.amount || 0), 0),
        pendingAmount: expenses.filter((e: any) => e.status === 'pending')
          .reduce((sum: number, e: any) => sum + (e.amountInDefaultCurrency || e.amount || 0), 0),
        approvedAmount: expenses.filter((e: any) => e.status === 'approved')
          .reduce((sum: number, e: any) => sum + (e.amountInDefaultCurrency || e.amount || 0), 0),
        rejectedAmount: expenses.filter((e: any) => e.status === 'rejected')
          .reduce((sum: number, e: any) => sum + (e.amountInDefaultCurrency || e.amount || 0), 0),
        monthlyTrend: 12.5, // Mock trend percentage
        averageExpense: expenses.length > 0 ? 
          expenses.reduce((sum: number, e: any) => sum + (e.amountInDefaultCurrency || e.amount || 0), 0) / expenses.length : 0
      };

      setStats(dashboardStats);

      // Generate chart data (last 6 months)
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
      const mockChartData: ChartData[] = months.map((month, index) => ({
        month,
        amount: Math.floor(Math.random() * 5000) + 1000,
        count: Math.floor(Math.random() * 20) + 5
      }));
      setChartData(mockChartData);

      // Get recent expenses (last 5)
      const recent = expenses.slice(0, 5);
      setRecentExpenses(recent);

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number, currency: string = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
    }).format(amount);
  };

  const getStatusBadge = (status: string) => {
    const baseClasses = "badge font-medium";
    switch (status) {
      case 'approved':
        return <span className={`${baseClasses} badge-success`}>✓ Approved</span>;
      case 'rejected':
        return <span className={`${baseClasses} badge-error`}>✗ Rejected</span>;
      case 'pending':
        return <span className={`${baseClasses} badge-warning`}>⏱ Pending</span>;
      default:
        return <span className={`${baseClasses} badge-info`}>{status}</span>;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  return (
    <div className="container">
      {/* Welcome Header */}
      <div className="text-center mb-8 fade-in">
        <h1 className="text-4xl font-bold text-white mb-2">
          Welcome back, {user?.firstName}! 👋
        </h1>
        <p className="text-xl text-white/80">
          Here's your expense management overview for {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
        </p>
      </div>

      {/* Stats Grid */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Expenses */}
          <div className="stat-card">
            <div className="flex items-center mb-4">
              <div className="p-3 bg-primary-100 rounded-lg">
                <div className="w-5 h-5"></div>
              </div>
              <div className="ml-4 flex items-center">
                <span className="text-sm font-medium text-gray-500">Total</span>
                {stats.monthlyTrend > 0 ? (
                  <div className="w-4 h-4"></div>
                ) : (
                  <div className="w-4 h-4"></div>
                )}
                <span className="text-xs text-gray-400 ml-1">{Math.abs(stats.monthlyTrend)}%</span>
              </div>
            </div>
            <div className="stat-value">{stats.totalExpenses}</div>
            <div className="stat-label">Total Expenses</div>
          </div>

          {/* Pending Expenses */}
          <div className="stat-card">
            <div className="flex items-center mb-4">
              <div className="p-3 bg-warning-100 rounded-lg">
                <div className="w-5 h-5"></div>
              </div>
            </div>
            <div className="stat-value">{stats.pendingExpenses}</div>
            <div className="stat-label">Pending Approval</div>
            <div className="text-sm text-gray-500 mt-2">
              {formatCurrency(stats.pendingAmount)}
            </div>
          </div>

          {/* Approved Expenses */}
          <div className="stat-card">
            <div className="flex items-center mb-4">
              <div className="p-3 bg-success-100 rounded-lg">
                <div className="w-5 h-5"></div>
              </div>
            </div>
            <div className="stat-value">{stats.approvedExpenses}</div>
            <div className="stat-label">Approved</div>
            <div className="text-sm text-gray-500 mt-2">
              {formatCurrency(stats.approvedAmount)}
            </div>
          </div>

          {/* Total Amount */}
          <div className="stat-card">
            <div className="flex items-center mb-4">
              <div className="p-3 bg-primary-100 rounded-lg">
                <div className="w-8 h-8 text-blue-500"></div>
              </div>
            </div>
            <div className="stat-value">{formatCurrency(stats.totalAmount)}</div>
            <div className="stat-label">Total Amount</div>
            <div className="text-sm text-gray-500 mt-2">
              Avg: {formatCurrency(stats.averageExpense)}
            </div>
          </div>
        </div>
      )}

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Monthly Trend Chart */}
        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <div className="w-5 h-5"></div>
              Monthly Trend
            </h3>
          </div>
          <div className="card-body">
            <div className="h-64 flex items-end justify-between space-x-2">
              {chartData.map((data, index) => (
                <div key={data.month} className="flex-1 flex flex-col items-center">
                  <div 
                    className="w-full bg-gradient-to-t from-primary-500 to-primary-300 rounded-t"
                    style={{ height: `${(data.amount / 100) * 100}%` }}
                  ></div>
                  <div className="text-xs text-gray-500 mt-2">{data.month}</div>
                  <div className="text-sm font-medium text-gray-700">{formatCurrency(data.amount)}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Category Distribution */}
        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <div className="w-5 h-5"></div>
              Category Distribution
            </h3>
          </div>
          <div className="card-body">
            <div className="space-y-4">
              {[
                { category: 'Travel', amount: 2500, percentage: 35 },
                { category: 'Meals', amount: 1800, percentage: 25 },
                { category: 'Office', amount: 1200, percentage: 17 },
                { category: 'Other', amount: 1600, percentage: 23 }
              ].map((cat) => (
                <div key={cat.category} className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-primary-500 rounded-full mr-3"></div>
                    <span className="text-sm font-medium text-gray-700">{cat.category}</span>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-semibold text-gray-900">{formatCurrency(cat.amount)}</div>
                    <div className="text-xs text-gray-500">{cat.percentage}%</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Expenses */}
      <div className="card">
        <div className="card-header flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <div className="w-5 h-5 mr-2"></div>
            Recent Expenses
          </h3>
          <Link 
            to="/expenses/new" 
            className="btn btn-primary"
          >
            New Expense
          </Link>
        </div>
        <div className="card-body">
          {recentExpenses.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-5 h-5 mr-2"></div>
              <h3 className="text-xl font-medium text-gray-900 mb-2">No expenses yet</h3>
              <p className="text-gray-500 mb-6">
                Start tracking your expenses by creating your first expense report.
              </p>
              <Link to="/expenses/new" className="btn btn-primary">
                Create Your First Expense
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Employee</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {recentExpenses.map((expense) => (
                    <tr key={expense._id} className="hover:bg-gray-50 transition-colors">
                      <td>
                        <div className="font-medium text-gray-900">{expense.title}</div>
                        <div className="text-sm text-gray-500">{expense.category}</div>
                      </td>
                      <td>
                        <div className="font-medium text-gray-900">
                          {expense.employee?.firstName} {expense.employee?.lastName}
                        </div>
                      </td>
                      <td>
                        <div className="font-semibold text-gray-900">
                          {formatCurrency(expense.amount, expense.currency)}
                        </div>
                      </td>
                      <td>{getStatusBadge(expense.status)}</td>
                      <td>
                        <div className="text-sm text-gray-500">
                          {new Date(expense.submittedAt).toLocaleDateString()}
                        </div>
                      </td>
                      <td>
                        <Link 
                          to={`/expenses/${expense._id}`}
                          className="btn btn-secondary"
                        >
                          View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
        <div className="card hover:shadow-xl cursor-pointer transition-all">
          <div className="card-body text-center">
            <div className="w-16 h-16 bg-primary-100 rounded-lg flex items-center justify-center mx-auto mb-4">
              <div className="w-5 h-5 mr-2"></div>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Submit Expense</h3>
            <p className="text-gray-500 mb-4">Create a new expense report for approval</p>
            <Link to="/expenses/new" className="btn btn-primary w-full">
              Get Started
            </Link>
          </div>
        </div>

        {user?.role !== 'employee' && (
          <div className="card hover:shadow-xl cursor-pointer transition-all">
            <div className="card-body text-center">
              <div className="w-16 h-16 bg-success-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <div className="w-5 h-5 mr-2"></div>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Review Expenses</h3>
              <p className="text-gray-500 mb-4">Approve or reject pending expense reports</p>
              <Link to="/expenses" className="btn btn-success w-full">
                Review Now
              </Link>
            </div>
          </div>
        )}

        <div className="card hover:shadow-xl cursor-pointer transition-all">
          <div className="card-body text-center">
            <div className="w-16 h-16 bg-warning-100 rounded-lg flex items-center justify-center mx-auto mb-4">
              <div className="w-5 h-5 mr-2"></div>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Analytics</h3>
            <p className="text-gray-500 mb-4">View detailed expense analytics and reports</p>
            <Link to="/analytics" className="btn btn-warning w-full">
              View Analytics
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
