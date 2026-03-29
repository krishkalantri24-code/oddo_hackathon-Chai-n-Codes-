import React, { useState } from 'react';
import { 
  CheckCircleIcon, 
  XCircleIcon, 
  UserIcon, 
  CurrencyDollarIcon,
  CalendarIcon,
  DocumentTextIcon
} from '@heroicons/react/24/outline';

interface PendingExpense {
  id: string;
  employee: {
    name: string;
    avatar?: string;
    email: string;
  };
  merchant: string;
  amount: number;
  currency: string;
  convertedAmount: number;
  baseCurrency: string;
  date: string;
  category: string;
  receiptImage?: string;
  notes: string;
}

interface ManagerInboxProps {
  pendingExpenses: PendingExpense[];
  onApprove: (id: string, comments?: string) => void;
  onReject: (id: string, comments: string) => void;
}

const ManagerInbox: React.FC<ManagerInboxProps> = ({
  pendingExpenses,
  onApprove,
  onReject
}) => {
  const [selectedExpense, setSelectedExpense] = useState<PendingExpense | null>(null);
  const [rejectionComments, setRejectionComments] = useState('');

  const handleApprove = () => {
    if (selectedExpense) {
      onApprove(selectedExpense.id, 'Approved by manager');
      setSelectedExpense(null);
      setRejectionComments('');
    }
  };

  const handleReject = () => {
    if (selectedExpense && rejectionComments.trim()) {
      onReject(selectedExpense.id, rejectionComments);
      setSelectedExpense(null);
      setRejectionComments('');
    }
  };

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
    }).format(amount);
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Left Pane - Expense List */}
      <div className="w-96 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Pending Approvals</h2>
          <p className="text-sm text-gray-500 mt-1">
            {pendingExpenses.length} expenses awaiting review
          </p>
        </div>
        
        <div className="flex-1 overflow-y-auto">
          {pendingExpenses.map((expense) => (
            <div
              key={expense.id}
              onClick={() => {
                setSelectedExpense(expense);
                setRejectionComments('');
              }}
              className={`p-4 border-b border-gray-100 cursor-pointer transition-colors ${
                selectedExpense?.id === expense.id
                  ? 'bg-blue-50 border-l-4 border-l-blue-500'
                  : 'hover:bg-gray-50'
              }`}
            >
              <div className="flex items-start space-x-3">
                {/* Employee Avatar */}
                <div className="flex-shrink-0">
                  {expense.employee.avatar ? (
                    <img
                      src={expense.employee.avatar}
                      alt={expense.employee.name}
                      className="w-10 h-10 rounded-full"
                    />
                  ) : (
                    <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
                      <UserIcon className="h-6 w-6 text-gray-600" />
                    </div>
                  )}
                </div>
                
                {/* Expense Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {expense.employee.name}
                    </p>
                    <span className="text-sm font-semibold text-gray-900">
                      {formatCurrency(expense.amount, expense.currency)}
                    </span>
                  </div>
                  
                  <p className="text-sm text-gray-500 truncate">{expense.merchant}</p>
                  
                  <div className="flex items-center mt-1 text-xs text-gray-400">
                    <CalendarIcon className="h-3 w-3 mr-1" />
                    {new Date(expense.date).toLocaleDateString()}
                    <span className="mx-2">•</span>
                    <span className="px-2 py-1 bg-gray-100 rounded text-gray-600">
                      {expense.category}
                    </span>
                  </div>
                  
                  {expense.currency !== expense.baseCurrency && (
                    <div className="mt-1 text-xs text-gray-500">
                      ≈ {formatCurrency(expense.convertedAmount, expense.baseCurrency)}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right Pane - Expense Detail */}
      <div className="flex-1 flex flex-col">
        {selectedExpense ? (
          <>
            {/* Header */}
            <div className="p-6 border-b border-gray-200 bg-white">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">
                    {selectedExpense.merchant}
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">
                    Submitted by {selectedExpense.employee.name}
                  </p>
                </div>
                
                <div className="text-right">
                  <p className="text-2xl font-bold text-gray-900">
                    {formatCurrency(selectedExpense.amount, selectedExpense.currency)}
                  </p>
                  {selectedExpense.currency !== selectedExpense.baseCurrency && (
                    <p className="text-sm text-gray-500">
                      {formatCurrency(selectedExpense.convertedAmount, selectedExpense.baseCurrency)}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Receipt Image */}
                <div>
                  <h4 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                    <DocumentTextIcon className="h-5 w-5 mr-2" />
                    Receipt
                  </h4>
                  {selectedExpense.receiptImage ? (
                    <img
                      src={selectedExpense.receiptImage}
                      alt="Receipt"
                      className="w-full rounded-lg border border-gray-200"
                    />
                  ) : (
                    <div className="w-full h-64 bg-gray-100 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center">
                      <div className="text-center">
                        <DocumentTextIcon className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                        <p className="text-gray-500">No receipt uploaded</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Expense Details */}
                <div className="space-y-6">
                  <div>
                    <h4 className="text-lg font-medium text-gray-900 mb-4">Expense Details</h4>
                    
                    <div className="space-y-4">
                      <div className="flex justify-between py-2 border-b border-gray-100">
                        <span className="text-sm text-gray-500">Employee</span>
                        <span className="text-sm font-medium text-gray-900">
                          {selectedExpense.employee.name}
                        </span>
                      </div>
                      
                      <div className="flex justify-between py-2 border-b border-gray-100">
                        <span className="text-sm text-gray-500">Date</span>
                        <span className="text-sm font-medium text-gray-900">
                          {new Date(selectedExpense.date).toLocaleDateString()}
                        </span>
                      </div>
                      
                      <div className="flex justify-between py-2 border-b border-gray-100">
                        <span className="text-sm text-gray-500">Category</span>
                        <span className="px-2 py-1 bg-gray-100 rounded text-sm text-gray-700">
                          {selectedExpense.category}
                        </span>
                      </div>
                      
                      <div className="flex justify-between py-2 border-b border-gray-100">
                        <span className="text-sm text-gray-500">Amount</span>
                        <div className="text-right">
                          <span className="text-sm font-medium text-gray-900">
                            {formatCurrency(selectedExpense.amount, selectedExpense.currency)}
                          </span>
                          {selectedExpense.currency !== selectedExpense.baseCurrency && (
                            <div className="text-xs text-gray-500">
                              {formatCurrency(selectedExpense.convertedAmount, selectedExpense.baseCurrency)}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {selectedExpense.notes && (
                    <div>
                      <h4 className="text-lg font-medium text-gray-900 mb-2">Notes</h4>
                      <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
                        {selectedExpense.notes}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Action Footer */}
            <div className="p-6 border-t border-gray-200 bg-white">
              <div className="space-y-4">
                {/* Rejection Comments */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Rejection Comments (required for rejection)
                  </label>
                  <textarea
                    value={rejectionComments}
                    onChange={(e) => setRejectionComments(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                    rows={3}
                    placeholder="Please provide a reason for rejection..."
                  />
                </div>

                {/* Action Buttons */}
                <div className="flex justify-end space-x-3">
                  <button
                    onClick={handleReject}
                    disabled={!rejectionComments.trim()}
                    className={`px-6 py-2 rounded-lg font-medium flex items-center ${
                      rejectionComments.trim()
                        ? 'bg-red-600 text-white hover:bg-red-700'
                        : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    <XCircleIcon className="h-4 w-4 mr-2" />
                    Reject
                  </button>
                  
                  <button
                    onClick={handleApprove}
                    className="px-6 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 flex items-center"
                  >
                    <CheckCircleIcon className="h-4 w-4 mr-2" />
                    Approve
                  </button>
                </div>
              </div>
            </div>
          </>
        ) : (
          // Empty State
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <CurrencyDollarIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Select an expense to review
              </h3>
              <p className="text-gray-500">
                Choose an expense from the list to view details and take action
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ManagerInbox;
