import React, { useState, useCallback } from 'react';
import { 
  CloudArrowUpIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  SparklesIcon,
  CurrencyDollarIcon,
  CalendarIcon,
  BuildingStorefrontIcon
} from '@heroicons/react/24/outline';

interface SmartScanModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface SmartScanData {
  merchant: string;
  amount: number;
  date: string;
  category: string;
  confidence: {
    merchant: number;
    amount: number;
    date: number;
    category: number;
  };
}

const SmartScanModal: React.FC<SmartScanModalProps> = ({ isOpen, onClose }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [scanStep, setScanStep] = useState<'upload' | 'scanning' | 'review' | 'submit'>('upload');
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [scanData, setScanData] = useState<SmartScanData | null>(null);
  const [editedData, setEditedData] = useState<SmartScanData | null>(null);
  const [currency, setCurrency] = useState('USD');
  const [notes, setNotes] = useState('');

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
      await startSmartScan(imageFile);
    }
  }, []);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      setReceiptFile(file);
      await startSmartScan(file);
    }
  };

  const startSmartScan = async (file: File) => {
    setScanStep('scanning');
    
    // Simulate smart scanning delay
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    // Mock smart scan data with confidence scores
    const mockScanData: SmartScanData = {
      merchant: 'Blue Bottle Coffee',
      amount: 18.75,
      date: new Date().toISOString().split('T')[0],
      category: 'Meals & Entertainment',
      confidence: {
        merchant: 0.92,
        amount: 0.88,
        date: 0.95,
        category: 0.79
      }
    };
    
    setScanData(mockScanData);
    setEditedData(mockScanData);
    setScanStep('review');
  };

  const handleFieldEdit = (field: keyof SmartScanData, value: string | number) => {
    if (editedData) {
      setEditedData({ ...editedData, [field]: value });
    }
  };

  const handleSubmit = () => {
    setScanStep('submit');
    // Handle submission logic here
    setTimeout(() => {
      onClose();
      // Reset state
      setScanStep('upload');
      setReceiptFile(null);
      setScanData(null);
      setEditedData(null);
      setNotes('');
    }, 2000);
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.9) return 'text-green-600';
    if (confidence >= 0.7) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getConfidenceIcon = (confidence: number) => {
    if (confidence >= 0.9) return <CheckCircleIcon className="h-4 w-4" />;
    if (confidence >= 0.7) return <ExclamationTriangleIcon className="h-4 w-4" />;
    return <ExclamationTriangleIcon className="h-4 w-4" />;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-indigo-50 to-blue-50">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <SparklesIcon className="h-6 w-6 text-indigo-600 mr-3" />
              <h2 className="text-xl font-semibold text-gray-900">SmartScan Expense</h2>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-xl"
            >
              ✕
            </button>
          </div>
          
          {/* Progress Steps */}
          <div className="flex items-center justify-between mt-4">
            {['upload', 'scanning', 'review', 'submit'].map((step, index) => (
              <div key={step} className="flex items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  scanStep === step || (scanStep === 'submit' && step === 'submit')
                    ? 'bg-indigo-600 text-white'
                    : scanStep === 'scanning' && step === 'upload'
                    ? 'bg-indigo-600 text-white'
                    : scanStep === 'review' && (step === 'upload' || step === 'scanning')
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-200 text-gray-600'
                }`}>
                  {scanStep === step && step === 'scanning' ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  ) : (
                    index + 1
                  )}
                </div>
                <span className={`ml-2 text-sm ${
                  scanStep === step || (scanStep === 'submit' && step === 'submit')
                    ? 'text-indigo-600 font-medium'
                    : 'text-gray-500'
                }`}>
                  {step.charAt(0).toUpperCase() + step.slice(1)}
                </span>
                {index < 3 && (
                  <div className={`w-12 h-0.5 mx-4 ${
                    scanStep === 'submit' || (scanStep === 'review' && index < 2) || (scanStep === 'scanning' && index < 1)
                      ? 'bg-indigo-600'
                      : 'bg-gray-200'
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {scanStep === 'upload' && (
            <div className="space-y-6">
              {/* Upload Area */}
              <div
                className={`border-2 border-dashed rounded-xl p-12 text-center transition-all ${
                  isDragging
                    ? 'border-indigo-500 bg-indigo-50'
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
                <p className="text-gray-500 mb-6">
                  Our AI will automatically extract all the details
                </p>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                  id="smart-scan-upload"
                />
                <label
                  htmlFor="smart-scan-upload"
                  className="inline-flex items-center px-6 py-3 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 cursor-pointer"
                >
                  <div className="w-5 h-5 mr-2"></div>
                  Take Photo or Browse
                </label>
              </div>

              {/* Features */}
              <div className="grid grid-cols-3 gap-4 mt-8">
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <CheckCircleIcon className="h-8 w-8 text-green-500 mx-auto mb-2" />
                  <p className="text-sm font-medium text-gray-900">Auto-Extract</p>
                  <p className="text-xs text-gray-500">Amount, date, merchant</p>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <SparklesIcon className="h-8 w-8 text-indigo-500 mx-auto mb-2" />
                  <p className="text-sm font-medium text-gray-900">Smart Categorize</p>
                  <p className="text-xs text-gray-500">AI-powered categories</p>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <CurrencyDollarIcon className="h-8 w-8 text-blue-500 mx-auto mb-2" />
                  <p className="text-sm font-medium text-gray-900">Currency Convert</p>
                  <p className="text-xs text-gray-500">Real-time rates</p>
                </div>
              </div>
            </div>
          )}

          {scanStep === 'scanning' && (
            <div className="text-center py-12">
              <div className="relative inline-flex">
                <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-indigo-600"></div>
                <SparklesIcon className="h-8 w-8 text-indigo-600 absolute top-2 left-2" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mt-6 mb-2">
                SmartScanning your receipt...
              </h3>
              <p className="text-gray-500">
                Our AI is reading and extracting all the details from your receipt
              </p>
            </div>
          )}

          {scanStep === 'review' && editedData && (
            <div className="space-y-6">
              {/* Receipt Preview */}
              <div className="flex items-start space-x-6">
                <div className="flex-shrink-0">
                  {receiptFile && (
                    <img
                      src={URL.createObjectURL(receiptFile)}
                      alt="Receipt"
                      className="w-48 h-48 object-cover rounded-lg border border-gray-200"
                    />
                  )}
                </div>
                
                {/* Editable Fields */}
                <div className="flex-1 space-y-4">
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center">
                      <BuildingStorefrontIcon className="h-5 w-5 text-gray-400 mr-3" />
                      <input
                        type="text"
                        value={editedData.merchant}
                        onChange={(e) => handleFieldEdit('merchant', e.target.value)}
                        className="bg-transparent border-none text-lg font-medium text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded px-2 py-1"
                      />
                    </div>
                    <div className={`flex items-center ${getConfidenceColor(scanData!.confidence.merchant)}`}>
                      {getConfidenceIcon(scanData!.confidence.merchant)}
                      <span className="ml-1 text-xs">
                        {Math.round(scanData!.confidence.merchant * 100)}%
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center">
                      <CurrencyDollarIcon className="h-5 w-5 text-gray-400 mr-3" />
                      <input
                        type="number"
                        step="0.01"
                        value={editedData.amount}
                        onChange={(e) => handleFieldEdit('amount', parseFloat(e.target.value))}
                        className="bg-transparent border-none text-lg font-medium text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded px-2 py-1 w-24"
                      />
                    </div>
                    <div className={`flex items-center ${getConfidenceColor(scanData!.confidence.amount)}`}>
                      {getConfidenceIcon(scanData!.confidence.amount)}
                      <span className="ml-1 text-xs">
                        {Math.round(scanData!.confidence.amount * 100)}%
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center">
                      <CalendarIcon className="h-5 w-5 text-gray-400 mr-3" />
                      <input
                        type="date"
                        value={editedData.date}
                        onChange={(e) => handleFieldEdit('date', e.target.value)}
                        className="bg-transparent border-none text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded px-2 py-1"
                      />
                    </div>
                    <div className={`flex items-center ${getConfidenceColor(scanData!.confidence.date)}`}>
                      {getConfidenceIcon(scanData!.confidence.date)}
                      <span className="ml-1 text-xs">
                        {Math.round(scanData!.confidence.date * 100)}%
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center">
                      <span className="text-gray-400 mr-3">📁</span>
                      <select
                        value={editedData.category}
                        onChange={(e) => handleFieldEdit('category', e.target.value)}
                        className="bg-transparent border-none text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded px-2 py-1"
                      >
                        <option value="Meals & Entertainment">Meals & Entertainment</option>
                        <option value="Travel">Travel</option>
                        <option value="Office Supplies">Office Supplies</option>
                        <option value="Transportation">Transportation</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div className={`flex items-center ${getConfidenceColor(scanData!.confidence.category)}`}>
                      {getConfidenceIcon(scanData!.confidence.category)}
                      <span className="ml-1 text-xs">
                        {Math.round(scanData!.confidence.category * 100)}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Additional Fields */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Currency
                  </label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                    <option value="GBP">GBP</option>
                    <option value="JPY">JPY</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tags
                  </label>
                  <input
                    type="text"
                    placeholder="Add tags..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Notes (optional)
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  rows={3}
                  placeholder="Add any additional notes..."
                />
              </div>

              {/* Submit Button */}
              <div className="flex justify-end space-x-3 pt-4">
                <button
                  onClick={onClose}
                  className="px-6 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmit}
                  className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center"
                >
                  <CheckCircleIcon className="h-4 w-4 mr-2" />
                  Submit Expense
                </button>
              </div>
            </div>
          )}

          {scanStep === 'submit' && (
            <div className="text-center py-12">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
                <CheckCircleIcon className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Expense Submitted Successfully!
              </h3>
              <p className="text-gray-500">
                Your expense has been submitted and is now pending approval
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SmartScanModal;
