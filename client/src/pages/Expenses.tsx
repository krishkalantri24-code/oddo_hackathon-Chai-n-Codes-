import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { expensesAPI } from '../services/api';

interface Expense {
  _id: string;
  title: string;
  description: string;
  amount: number;
  currency: string;
  amountInDefaultCurrency: number;
  category: string;
  date: string;
  status: 'pending' | 'approved' | 'rejected';
  submittedAt: string;
  employee: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
    employeeId?: string;
  };
  approvalWorkflow?: Array<{
    approver: {
      firstName: string;
      lastName: string;
    };
    status: string;
    actionDate?: string;
  }>;
}

interface Pagination {
  total: number;
  page: number;
  pages: number;
}

const Expenses: React.FC = () => {
  const { user } = useAuth();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [pagination, setPagination] = useState<Pagination>({
    total: 0,
    page: 1,
    pages: 1
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [error, setError] = useState('');

  const fetchExpenses = useCallback(async (pageNumber = currentPage) => {
    setLoading(true);
    setError('');
    try {
      const params: { page?: number; limit?: number; status?: string; employeeId?: string } = {
        page: pageNumber,
        limit: itemsPerPage,
      };

      if (statusFilter) {
        params.status = statusFilter;
      }
      // If the logged-in user is an employee, only fetch their expenses
      if (user?.role === 'employee') {
        params.employeeId = user.id;
      }

      const response = await expensesAPI.getAll(params);
      // Ensure response.data is an object with expenses and pagination, or handle direct array
      const { expenses: fetchedExpenses, pagination: fetchedPagination } = response.data || {};

      setExpenses(fetchedExpenses || response.data);
      setPagination(fetchedPagination || { 
        total: (fetchedExpenses || response.data).length, 
        page: pageNumber, 
        pages: Math.ceil((fetchedExpenses || response.data).length / itemsPerPage) 
      });
      setCurrentPage(pageNumber);
    } catch (err: any) {
      console.error('Failed to fetch expenses:', err);
      setError(err.response?.data?.message || 'Failed to fetch expenses.');
    } finally {
      setLoading(false);
    }
  }, [user, itemsPerPage, statusFilter, currentPage]);

  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  // Helper to format currency
  const formatCurrency = (amount: number, currency: string = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
    }).format(amount);
  };

  // Filter expenses based on search and filters
  const filteredExpenses = expenses.filter(expense => {
    const matchesSearch = (expense.title || '').toLowerCase().includes((searchTerm || '').toLowerCase()) ||
                         (expense.description || '').toLowerCase().includes((searchTerm || '').toLowerCase()) ||
                         (expense.employee?.firstName || '').toLowerCase().includes((searchTerm || '').toLowerCase()) ||
                         (expense.employee?.lastName || '').toLowerCase().includes((searchTerm || '').toLowerCase());
    
    const matchesStatus = !statusFilter || expense.status === statusFilter;
    const matchesCategory = !categoryFilter || expense.category === categoryFilter;
    
    return matchesSearch && matchesStatus && matchesCategory;
  });

  // Get status badge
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

  // Handle approval/rejection
  const handleApprove = async (expenseId: string) => {
    try {
      await expensesAPI.approve(expenseId, 'Approved by manager');
      fetchExpenses();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to approve expense');
    }
  };

  const handleReject = async (expenseId: string) => {
    try {
      await expensesAPI.reject(expenseId, 'Rejected by manager', 'Expense rejected');
      fetchExpenses();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to reject expense');
    }
  };

  // Pagination
  const totalPages = Math.ceil(filteredExpenses.length / itemsPerPage);
  const paginatedExpenses = filteredExpenses.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  return (
    <div className="container">
      {/* Header */}
      <div className="mb-8 fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Expense Management</h1>
            <p className="text-white/80">
              {user?.role === 'employee' ? 'Your expense reports' : 'Manage and review expense reports'}
            </p>
          </div>
          <Link to="/expenses/new" className="btn btn-primary">
            <div className="w-5 h-5"></div>
            New Expense
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="stat-card">
          <div className="flex items-center mb-4">
            <div className="p-3 bg-primary-100 rounded-lg">
              <div className="w-5 h-5"></div>
            </div>
          </div>
          <div className="stat-value">{expenses.length}</div>
          <div className="stat-label">Total Expenses</div>
        </div>

        <div className="stat-card">
          <div className="flex items-center mb-4">
            <div className="p-3 bg-warning-100 rounded-lg">
              <div className="w-6 h-6 text-warning-600"></div>
            </div>
          </div>
          <div className="stat-value">{expenses.filter(e => e.status === 'pending').length}</div>
          <div className="stat-label">Pending</div>
        </div>

        <div className="stat-card">
          <div className="flex items-center mb-4">
            <div className="p-3 bg-success-100 rounded-lg">
              <div className="w-6 h-6 text-success-600"></div>
            </div>
          </div>
          <div className="stat-value">{expenses.filter(e => e.status === 'approved').length}</div>
          <div className="stat-label">Approved</div>
        </div>

        <div className="stat-card">
          <div className="flex items-center mb-4">
            <div className="p-3 bg-error-100 rounded-lg">
              <div className="w-6 h-6 text-error-600"></div>
            </div>
          </div>
          <div className="stat-value">{expenses.filter(e => e.status === 'rejected').length}</div>
          <div className="stat-label">Rejected</div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="card mb-6">
        <div className="card-body">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Search */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <div className="w-5 h-5"></div>
              </div>
              <input
                type="text"
                className="input-field pl-10"
                placeholder="Search expenses..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {/* Status Filter */}
            <select
              className="input-field"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All Status</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>

            {/* Category Filter */}
            <select
              className="input-field"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="">All Categories</option>
              <option value="Travel">Travel</option>
              <option value="Meals">Meals</option>
              <option value="Office">Office</option>
              <option value="Other">Other</option>
            </select>

            {/* Clear Filters */}
            <button
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('');
                setCategoryFilter('');
              }}
              className="btn btn-secondary"
            >
              <div className="w-5 h-5 mr-2"></div>
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-error-50 border border-error-200 text-error-700 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      {/* Expenses Table */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-semibold text-gray-900">Expense Reports</h3>
        </div>
        <div className="card-body">
          {paginatedExpenses.length === 0 ? (
            <div className="text-center py-12">
              <div className="mx-auto h-16 w-16 text-gray-400 mb-4"></div>
              <h3 className="text-xl font-medium text-gray-900 mb-2">No expenses found</h3>
              <p className="text-gray-500 mb-6">
                {searchTerm || statusFilter || categoryFilter 
                  ? 'Try adjusting your filters or search terms.'
                  : 'Start tracking your expenses by creating your first expense report.'
                }
              </p>
              <Link to="/expenses/new" className="btn btn-primary">
                <div className="w-5 h-5"></div>
                Create Your First Expense
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Expense Details</th>
                    <th>Employee</th>
                    <th>Amount</th>
                    <th>Category</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedExpenses.map((expense) => (
                    <tr key={expense._id} className="hover:bg-gray-50 transition-colors">
                      <td>
                        <div className="font-medium text-gray-900">{expense.title}</div>
                        <div className="text-sm text-gray-500">{expense.description}</div>
                      </td>
                      <td>
                        <div className="flex items-center">
                          <div className="h-8 w-8 rounded-full bg-primary-100 flex items-center justify-center mr-3">
                            <div className="w-4 h-4 text-primary-600"></div>
                          </div>
                          <div>
                            <div className="font-medium text-gray-900">
                              {expense.employee?.firstName || 'Unknown'} {expense.employee?.lastName || ''}
                            </div>
                            <div className="text-sm text-gray-500">{expense.employee?.email || 'No email'}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="font-semibold text-gray-900">
                          {formatCurrency(expense.amount, expense.currency)}
                        </div>
                        {expense.currency !== 'USD' && (
                          <div className="text-sm text-gray-500">
                            {formatCurrency(expense.amountInDefaultCurrency, 'USD')}
                          </div>
                        )}
                      </td>
                      <td>
                        <span className="badge badge-info">{expense.category}</span>
                      </td>
                      <td>{getStatusBadge(expense.status)}</td>
                      <td>
                        <div className="text-sm text-gray-500">
                          {new Date(expense.submittedAt).toLocaleDateString()}
                        </div>
                      </td>
                      <td>
                        <div className="flex items-center space-x-2">
                          <Link
                            to={`/expenses/${expense._id}`}
                            className="btn btn-secondary"
                          >
                            <div className="w-4 h-4 mr-2"></div>
                          </Link>
                          
                          {user?.role !== 'employee' && expense.status === 'pending' && (
                            <>
                              <button
                                onClick={() => handleApprove(expense._id)}
                                className="btn btn-success"
                              >
                                <div className="w-4 h-4 mr-2"></div>
                              </button>
                              <button
                                onClick={() => handleReject(expense._id)}
                                className="btn btn-error"
                              >
                                <div className="w-4 h-4 mr-2"></div>
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-6">
              <div className="text-sm text-gray-700">
                Showing {((currentPage - 1) * itemsPerPage) + 1} to{' '}
                {Math.min(currentPage * itemsPerPage, filteredExpenses.length)} of{' '}
                {filteredExpenses.length} results
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="btn btn-secondary"
                >
                  Previous
                </button>
                <span className="text-sm text-gray-700">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  className="btn btn-secondary"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Expenses;
