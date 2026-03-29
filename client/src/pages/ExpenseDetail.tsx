import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { expensesAPI } from '../services/api';
import {
  DocumentTextIcon,
  ArrowLeftIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  EyeIcon
} from '@heroicons/react/24/outline';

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
  approvedAt?: string;
  rejectedAt?: string;
  rejectionReason?: string;
  tags: string[];
  employee: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
    employeeId?: string;
  };
  approvalWorkflow: Array<{
    approver: {
      id: string;
      firstName: string;
      lastName: string;
      email: string;
    };
    status: 'pending' | 'approved' | 'rejected' | 'skipped';
    actionDate?: string;
    comments?: string;
    step: number;
  }>;
  receipt?: {
    filename: string;
    originalName: string;
    path: string;
    size: number;
    mimeType: string;
    ocrData?: {
      merchant: string;
      date: string;
      amount: string;
      items: string[];
      confidence: number;
    };
  };
  finalApprover?: {
    _id: string;
    firstName: string;
    lastName: string;
  };
}

const ExpenseDetail: React.FC = () => {
  const { user } = useAuth();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [expense, setExpense] = useState<Expense | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    if (id) {
      fetchExpense(id);
    }
  }, [id]);

  const fetchExpense = async (expenseId: string) => {
    try {
      setLoading(true);
      const response = await expensesAPI.getById(expenseId);
      setExpense(response.data.expense);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch expense');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async () => {
    if (!expense) return;
    
    const comments = window.prompt('Add any comments (optional):');
    try {
      setActionLoading(true);
      await expensesAPI.approve(expense._id, comments || '');
      fetchExpense(expense._id);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to approve expense');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    if (!expense) return;
    
    const reason = window.prompt('Please provide a reason for rejection:');
    if (reason) {
      try {
        setActionLoading(true);
        await expensesAPI.reject(expense._id, reason, reason);
        fetchExpense(expense._id);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to reject expense');
      } finally {
        setActionLoading(false);
      }
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-success-100 text-success-800">
            <CheckCircleIcon className="w-4 h-4 mr-1" />
            Approved
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-error-100 text-error-800">
            <XCircleIcon className="w-4 h-4 mr-1" />
            Rejected
          </span>
        );
      case 'pending':
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-warning-100 text-warning-800">
            <ClockIcon className="w-4 h-4 mr-1" />
            Pending
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-800">
            {status}
          </span>
        );
    }
  };

  const formatCurrency = (amount: number, currency: string = user?.company?.defaultCurrency || 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
    }).format(amount);
  };

  const canApproveReject = () => {
    if (!expense || user?.role === 'employee') return false;
    
    const currentStep = expense.approvalWorkflow.find(
      step => step.status === 'pending'
    );
    
    return currentStep && currentStep.approver.id === user?.id;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (error || !expense) {
    return (
      <div className="text-center py-12">
        <div className="text-error-600">{error || 'Expense not found'}</div>
        <Link to="/expenses" className="mt-4 btn btn-primary">
          Back to Expenses
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <button
            onClick={() => navigate('/expenses')}
            className="mr-4 p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100"
          >
            <ArrowLeftIcon className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">{expense.title}</h1>
            <p className="mt-1 text-sm text-gray-600">
              Expense Report Details
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-4">
          {getStatusBadge(expense.status)}
          {canApproveReject() && (
            <div className="flex space-x-2">
              <button
                onClick={handleApprove}
                disabled={actionLoading}
                className="btn btn-success disabled:opacity-50"
              >
                Approve
              </button>
              <button
                onClick={handleReject}
                disabled={actionLoading}
                className="btn btn-error disabled:opacity-50"
              >
                Reject
              </button>
            </div>
          )}
        </div>
      </div>

      {error && (
        <div className="bg-error-50 border border-error-200 text-error-600 px-4 py-3 rounded-md">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Expense Details */}
          <div className="card">
            <div className="card-header">
              <h3 className="text-lg font-medium text-gray-900">Expense Information</h3>
            </div>
            <div className="card-body">
              <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
                <div>
                  <dt className="text-sm font-medium text-gray-500">Title</dt>
                  <dd className="mt-1 text-sm text-gray-900">{expense.title}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Category</dt>
                  <dd className="mt-1 text-sm text-gray-900 capitalize">{expense.category}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Amount</dt>
                  <dd className="mt-1 text-sm text-gray-900">
                    {formatCurrency(expense.amount, expense.currency)}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Amount in {user?.company?.defaultCurrency}</dt>
                  <dd className="mt-1 text-sm text-gray-900">
                    {formatCurrency(expense.amountInDefaultCurrency)}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Date</dt>
                  <dd className="mt-1 text-sm text-gray-900">
                    {new Date(expense.date).toLocaleDateString()}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Submitted</dt>
                  <dd className="mt-1 text-sm text-gray-900">
                    {new Date(expense.submittedAt).toLocaleDateString()}
                  </dd>
                </div>
                {expense.approvedAt && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Approved</dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {new Date(expense.approvedAt).toLocaleDateString()}
                    </dd>
                  </div>
                )}
                {expense.rejectedAt && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Rejected</dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {new Date(expense.rejectedAt).toLocaleDateString()}
                    </dd>
                  </div>
                )}
              </dl>
              
              {expense.description && (
                <div className="mt-6">
                  <dt className="text-sm font-medium text-gray-500">Description</dt>
                  <dd className="mt-1 text-sm text-gray-900">{expense.description}</dd>
                </div>
              )}

              {expense.rejectionReason && (
                <div className="mt-6">
                  <dt className="text-sm font-medium text-gray-500">Rejection Reason</dt>
                  <dd className="mt-1 text-sm text-error-600">{expense.rejectionReason}</dd>
                </div>
              )}

              {expense.tags.length > 0 && (
                <div className="mt-6">
                  <dt className="text-sm font-medium text-gray-500">Tags</dt>
                  <dd className="mt-1">
                    <div className="flex flex-wrap gap-2">
                      {expense.tags.map((tag, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </dd>
                </div>
              )}
            </div>
          </div>

          {/* Receipt */}
          {expense.receipt && (
            <div className="card">
              <div className="card-header">
                <h3 className="text-lg font-medium text-gray-900">Receipt</h3>
              </div>
              <div className="card-body">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center">
                    <DocumentTextIcon className="h-5 w-5 text-gray-400 mr-2" />
                    <span className="text-sm text-gray-900">{expense.receipt.originalName}</span>
                  </div>
                  <button
                    onClick={() => window.open(`/uploads/receipts/${expense.receipt?.filename}`, '_blank')}
                    className="text-primary-600 hover:text-primary-900 text-sm"
                  >
                    <EyeIcon className="h-4 w-4 inline mr-1" />
                    View Receipt
                  </button>
                </div>
                
                {expense.receipt.ocrData && (
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="text-sm font-medium text-gray-900 mb-2">OCR Extracted Data</h4>
                    <div className="text-sm text-gray-600 space-y-1">
                      {expense.receipt.ocrData.merchant && (
                        <p><strong>Merchant:</strong> {expense.receipt.ocrData.merchant}</p>
                      )}
                      {expense.receipt.ocrData.amount && (
                        <p><strong>Amount:</strong> {expense.receipt.ocrData.amount}</p>
                      )}
                      {expense.receipt.ocrData.date && (
                        <p><strong>Date:</strong> {expense.receipt.ocrData.date}</p>
                      )}
                      {expense.receipt.ocrData.confidence && (
                        <p><strong>Confidence:</strong> {expense.receipt.ocrData.confidence}%</p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Employee Info */}
          <div className="card">
            <div className="card-header">
              <h3 className="text-lg font-medium text-gray-900">Employee</h3>
            </div>
            <div className="card-body">
              <div className="flex items-center">
                <div className="h-10 w-10 rounded-full bg-primary-500 flex items-center justify-center">
                  <span className="text-white text-sm font-medium">
                    {(expense.employee?.firstName || 'U')[0]}{(expense.employee?.lastName || 'N')[0]}
                  </span>
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-900">
                    {expense.employee?.firstName || 'Unknown'} {expense.employee?.lastName || ''}
                  </p>
                  <p className="text-sm text-gray-500">{expense.employee?.email || 'No email'}</p>
                  {expense.employee?.employeeId && (
                    <p className="text-xs text-gray-400">ID: {expense.employee.employeeId}</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Approval Workflow */}
          <div className="card">
            <div className="card-header">
              <h3 className="text-lg font-medium text-gray-900">Approval Workflow</h3>
            </div>
            <div className="card-body">
              <div className="space-y-4">
                {expense.approvalWorkflow.map((step, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <div className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center ${
                      step.status === 'approved' ? 'bg-success-500' :
                      step.status === 'rejected' ? 'bg-error-500' :
                      'bg-gray-300'
                    }`}>
                      {step.status === 'approved' && <CheckCircleIcon className="w-4 h-4 text-white" />}
                      {step.status === 'rejected' && <XCircleIcon className="w-4 h-4 text-white" />}
                      {step.status === 'pending' && <ClockIcon className="w-4 h-4 text-white" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900">
                        {step.approver.firstName} {step.approver.lastName}
                      </p>
                      <p className="text-sm text-gray-500">{step.approver.email}</p>
                      {step.actionDate && (
                        <p className="text-xs text-gray-400">
                          {new Date(step.actionDate).toLocaleDateString()}
                        </p>
                      )}
                      {step.comments && (
                        <p className="text-sm text-gray-600 mt-1">"{step.comments}"</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExpenseDetail;
