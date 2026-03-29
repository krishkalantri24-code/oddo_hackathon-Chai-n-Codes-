import React, { useState, useCallback } from 'react';
import { CloudArrowUpIcon, DocumentTextIcon, CheckCircleIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';

interface ExpenseSubmissionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (expenseData: any) => void;
}

interface OCRData {
  amount: number;
  date: string;
  merchant: string;
  confidence: {
    amount: number;
    date: number;
    merchant: number;
  };
}

const ExpenseSubmissionModal: React.FC<ExpenseSubmissionModalProps> = ({
  isOpen,
  onClose,
  onSubmit
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [isOCRProcessing, setIsOCRProcessing] = useState(false);
  const [ocrData, setOCRData] = useState<OCRData | null>(null);
  const [formData, setFormData] = useState({
    amount: '',
    date: '',
    merchant: '',
    category: 'Meals',
    currency: 'USD',
    notes: ''
  });
  const [convertedAmount, setConvertedAmount] = useState<number | null>(null);
  const [showWarning, setShowWarning] = useState(false);

  const companyBaseCurrency = 'USD';
  const HIGH_VALUE_THRESHOLD = 1000;

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = Array.from(e.dataTransfer.files);
    const imageFile = files.find(file => file.type.startsWith('image/'));
    
    if (imageFile) {
      setReceiptFile(imageFile);
      await simulateOCR(imageFile);
    }
  }, []);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      setReceiptFile(file);
      await simulateOCR(file);
    }
  };

  const simulateOCR = async (file: File) => {
    setIsOCRProcessing(true);
    
    // Simulate OCR processing delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Mock OCR data with confidence scores
    const mockOCRData: OCRData = {
      amount: Math.floor(Math.random() * 500) + 50,
      date: new Date().toISOString().split('T')[0],
      merchant: ['Starbucks', 'Uber', 'Amazon', 'Restaurant', 'Gas Station'][Math.floor(Math.random() * 5)],
      confidence: {
        amount: 0.85 + Math.random() * 0.15,
        date: 0.90 + Math.random() * 0.10,
        merchant: 0.75 + Math.random() * 0.25
      }
    };
    
    setOCRData(mockOCRData);
    setFormData({
      ...formData,
      amount: mockOCRData.amount.toString(),
      date: mockOCRData.date,
      merchant: mockOCRData.merchant
    });
    setIsOCRProcessing(false);
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const amount = parseFloat(e.target.value);
    setFormData({ ...formData, amount: e.target.value });
    
    // Check for high-value warning
    setShowWarning(amount > HIGH_VALUE_THRESHOLD);
    
    // Handle currency conversion
    if (formData.currency !== companyBaseCurrency && amount > 0) {
      fetchExchangeRate(amount);
    } else {
      setConvertedAmount(null);
    }
  };

  const fetchExchangeRate = async (amount: number) => {
    try {
      const response = await fetch(`https://api.exchangerate-api.com/v4/latest/${companyBaseCurrency}`);
      const data = await response.json();
      const rate = data.rates[formData.currency];
      if (rate) {
        setConvertedAmount(amount / rate);
      }
    } catch (error) {
      console.error('Failed to fetch exchange rate:', error);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      amount: parseFloat(formData.amount),
      receiptFile,
      ocrData
    });
    onClose();
  };

  const getFieldHighlight = (field: 'amount' | 'date' | 'merchant') => {
    if (!ocrData) return '';
    const confidence = ocrData.confidence[field];
    return confidence < 0.85 ? 'border-yellow-400 bg-yellow-50' : '';
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900">Submit Expense</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          </div>
        </div>

        <div className="p-6">
          {!receiptFile ? (
            // Drag and Drop Zone
            <div
              className={`border-2 border-dashed rounded-xl p-12 text-center transition-colors ${
                isDragging
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-300 hover:border-gray-400'
              }`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <CloudArrowUpIcon className="mx-auto h-16 w-16 text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Drop your receipt here
              </h3>
              <p className="text-gray-500 mb-4">
                or click to browse from your computer
              </p>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
                id="receipt-upload"
              />
              <label
                htmlFor="receipt-upload"
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 cursor-pointer"
              >
                Browse Files
              </label>
            </div>
          ) : (
            // Form with OCR Data
            <div className="space-y-6">
              {/* OCR Processing State */}
              {isOCRProcessing && (
                <div className="flex items-center justify-center p-8">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                  <span className="ml-3 text-gray-600">Scanning receipt...</span>
                </div>
              )}

              {/* Receipt Preview */}
              {receiptFile && !isOCRProcessing && (
                <div className="flex items-start space-x-6">
                  <div className="flex-shrink-0">
                    <img
                      src={URL.createObjectURL(receiptFile)}
                      alt="Receipt"
                      className="w-48 h-48 object-cover rounded-lg border border-gray-200"
                    />
                  </div>
                  
                  {/* Form Fields */}
                  <div className="flex-1 space-y-4">
                    <form onSubmit={handleSubmit} className="space-y-4">
                      {/* Amount Field with Confidence Highlight */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Amount
                        </label>
                        <div className="relative">
                          <input
                            type="number"
                            step="0.01"
                            value={formData.amount}
                            onChange={handleAmountChange}
                            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${getFieldHighlight('amount')}`}
                            placeholder="0.00"
                          />
                          {ocrData && ocrData.confidence.amount < 0.85 && (
                            <div className="absolute right-2 top-2">
                              <ExclamationTriangleIcon className="h-5 w-5 text-yellow-500" />
                            </div>
                          )}
                        </div>
                        {ocrData && (
                          <p className="text-xs text-gray-500 mt-1">
                            OCR Confidence: {Math.round(ocrData.confidence.amount * 100)}%
                          </p>
                        )}
                      </div>

                      {/* Date Field with Confidence Highlight */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Date
                        </label>
                        <input
                          type="date"
                          value={formData.date}
                          onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                          className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${getFieldHighlight('date')}`}
                        />
                        {ocrData && (
                          <p className="text-xs text-gray-500 mt-1">
                            OCR Confidence: {Math.round(ocrData.confidence.date * 100)}%
                          </p>
                        )}
                      </div>

                      {/* Merchant Field with Confidence Highlight */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Merchant
                        </label>
                        <input
                          type="text"
                          value={formData.merchant}
                          onChange={(e) => setFormData({ ...formData, merchant: e.target.value })}
                          className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${getFieldHighlight('merchant')}`}
                          placeholder="Merchant name"
                        />
                        {ocrData && (
                          <p className="text-xs text-gray-500 mt-1">
                            OCR Confidence: {Math.round(ocrData.confidence.merchant * 100)}%
                          </p>
                        )}
                      </div>

                      {/* Currency and Converted Amount */}
                      <div className="flex space-x-4">
                        <div className="flex-1">
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Currency
                          </label>
                          <select
                            value={formData.currency}
                            onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="USD">USD</option>
                            <option value="EUR">EUR</option>
                            <option value="GBP">GBP</option>
                            <option value="JPY">JPY</option>
                          </select>
                        </div>
                        
                        {convertedAmount && (
                          <div className="flex-1">
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              {companyBaseCurrency} Equivalent
                            </label>
                            <div className="px-3 py-2 bg-green-100 border border-green-300 rounded-lg">
                              <span className="text-green-800 font-medium">
                                ${convertedAmount.toFixed(2)} {companyBaseCurrency}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Category */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Category
                        </label>
                        <select
                          value={formData.category}
                          onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="Meals">Meals</option>
                          <option value="Travel">Travel</option>
                          <option value="Office">Office Supplies</option>
                          <option value="Transportation">Transportation</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>

                      {/* Notes */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Notes
                        </label>
                        <textarea
                          value={formData.notes}
                          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          rows={3}
                          placeholder="Add any additional notes..."
                        />
                      </div>

                      {/* High Value Warning */}
                      {showWarning && (
                        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                          <div className="flex items-start">
                            <ExclamationTriangleIcon className="h-5 w-5 text-yellow-600 mt-0.5 mr-3 flex-shrink-0" />
                            <div>
                              <h4 className="text-sm font-medium text-yellow-800">
                                High-Value Expense Alert
                              </h4>
                              <p className="text-sm text-yellow-700 mt-1">
                                This expense triggers a High-Value Routing Rule and will require additional specific approval.
                              </p>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Submit Button */}
                      <div className="flex justify-end space-x-3 pt-4">
                        <button
                          type="button"
                          onClick={onClose}
                          className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center"
                        >
                          <CheckCircleIcon className="h-4 w-4 mr-2" />
                          Submit Expense
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ExpenseSubmissionModal;
