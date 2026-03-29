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

interface PremiumSmartScanModalProps {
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

const PremiumSmartScanModal: React.FC<PremiumSmartScanModalProps> = ({ isOpen, onClose }) => {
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
      merchant: 'Artisan Coffee Roasters',
      amount: 22.75,
      date: new Date().toISOString().split('T')[0],
      category: 'Meals & Entertainment',
      confidence: {
        merchant: 0.94,
        amount: 0.89,
        date: 0.96,
        category: 0.82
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
    if (confidence >= 0.9) return 'text-sage';
    if (confidence >= 0.7) return 'text-olive-green-light';
    return 'text-wood-brown';
  };

  const getConfidenceIcon = (confidence: number) => {
    if (confidence >= 0.9) return <CheckCircleIcon className="h-4 w-4" />;
    if (confidence >= 0.7) return <ExclamationTriangleIcon className="h-4 w-4" />;
    return <ExclamationTriangleIcon className="h-4 w-4" />;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="premium-modal w-full max-w-2xl max-h-[90vh] overflow-hidden">
        {/* Premium Header */}
        <div className="premium-modal-header">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <SparklesIcon className="h-6 w-6 text-white mr-3" />
              <h2 className="text-xl font-semibold text-white">Premium SmartScan</h2>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:text-cream text-xl"
            >
              ✕
            </button>
          </div>
          
          {/* Premium Progress Steps */}
          <div className="flex items-center justify-between mt-6">
            {['upload', 'scanning', 'review', 'submit'].map((step, index) => (
              <div key={step} className="flex items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  scanStep === step || (scanStep === 'submit' && step === 'submit')
                    ? 'bg-white text-olive-green'
                    : scanStep === 'scanning' && step === 'upload'
                    ? 'bg-white text-olive-green'
                    : scanStep === 'review' && (step === 'upload' || step === 'scanning')
                    ? 'bg-white text-olive-green'
                    : 'bg-olive-green-light text-white'
                }`}>
                  {scanStep === step && step === 'scanning' ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-olive-green"></div>
                  ) : (
                    index + 1
                  )}
                </div>
                <span className={`ml-2 text-sm ${
                  scanStep === step || (scanStep === 'submit' && step === 'submit')
                    ? 'text-white font-medium'
                    : 'text-olive-green-light'
                }`}>
                  {step.charAt(0).toUpperCase() + step.slice(1)}
                </span>
                {index < 3 && (
                  <div className={`w-12 h-0.5 mx-4 ${
                    scanStep === 'submit' || (scanStep === 'review' && index < 2) || (scanStep === 'scanning' && index < 1)
                      ? 'bg-white'
                      : 'bg-olive-green-light'
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Premium Content */}
        <div className="p-6">
          {scanStep === 'upload' && (
            <div className="space-y-6">
              {/* Premium Upload Area */}
              <div
                className={`border-2 border-dashed rounded-xl p-12 text-center transition-all ${
                  isDragging
                    ? 'border-olive-green bg-cream'
                    : 'border-sage hover:border-olive-green bg-cream'
                }`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
              >
                <CloudArrowUpIcon className="mx-auto h-16 w-16 text-wood-brown mb-4" />
                <h3 className="text-lg font-medium text-wood-brown mb-2">
                  Drop your receipt here
                </h3>
                <p className="text-wood-brown mb-6">
                  Our AI will automatically extract all the details
                </p>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                  id="premium-scan-upload"
                />
                <label
                  htmlFor="premium-scan-upload"
                  className="premium-btn cursor-pointer"
                >
                  <div className="w-5 h-5 mr-2"></div>
                  Take Photo or Browse
                </label>
              </div>

              {/* Premium Features */}
              <div className="grid grid-cols-3 gap-4 mt-8">
                <div className="text-center p-4 bg-cream rounded-lg border border-sage">
                  <CheckCircleIcon className="h-8 w-8 text-sage mx-auto mb-2" />
                  <p className="text-sm font-medium text-wood-brown">Auto-Extract</p>
                  <p className="text-xs text-wood-brown">Amount, date, merchant</p>
                </div>
                <div className="text-center p-4 bg-cream rounded-lg border border-sage">
                  <SparklesIcon className="h-8 w-8 text-olive-green mx-auto mb-2" />
                  <p className="text-sm font-medium text-wood-brown">Smart Categorize</p>
                  <p className="text-xs text-wood-brown">AI-powered categories</p>
                </div>
                <div className="text-center p-4 bg-cream rounded-lg border border-sage">
                  <CurrencyDollarIcon className="h-8 w-8 text-wood-brown mx-auto mb-2" />
                  <p className="text-sm font-medium text-wood-brown">Currency Convert</p>
                  <p className="text-xs text-wood-brown">Real-time rates</p>
                </div>
              </div>
            </div>
          )}

          {scanStep === 'scanning' && (
            <div className="text-center py-12">
              <div className="relative inline-flex">
                <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-olive-green"></div>
                <SparklesIcon className="h-8 w-8 text-olive-green absolute top-2 left-2" />
              </div>
              <h3 className="text-xl font-semibold text-wood-brown mt-6 mb-2">
                SmartScanning your receipt...
              </h3>
              <p className="text-wood-brown">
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
                      className="w-48 h-48 object-cover rounded-lg border border-wood-brown"
                    />
                  )}
                </div>
                
                {/* Editable Fields */}
                <div className="flex-1 space-y-4">
                  <div className="flex items-center justify-between p-3 bg-cream rounded-lg border border-sage">
                    <div className="flex items-center">
                      <BuildingStorefrontIcon className="h-5 w-5 text-wood-brown mr-3" />
                      <input
                        type="text"
                        value={editedData.merchant}
                        onChange={(e) => handleFieldEdit('merchant', e.target.value)}
                        className="bg-transparent border-none text-lg font-medium text-wood-brown focus:outline-none focus:ring-2 focus:ring-olive-green rounded px-2 py-1"
                      />
                    </div>
                    <div className={`flex items-center ${getConfidenceColor(scanData!.confidence.merchant)}`}>
                      {getConfidenceIcon(scanData!.confidence.merchant)}
                      <span className="ml-1 text-xs">
                        {Math.round(scanData!.confidence.merchant * 100)}%
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-cream rounded-lg border border-sage">
                    <div className="flex items-center">
                      <CurrencyDollarIcon className="h-5 w-5 text-wood-brown mr-3" />
                      <input
                        type="number"
                        step="0.01"
                        value={editedData.amount}
                        onChange={(e) => handleFieldEdit('amount', parseFloat(e.target.value))}
                        className="bg-transparent border-none text-lg font-medium text-wood-brown focus:outline-none focus:ring-2 focus:ring-olive-green rounded px-2 py-1 w-24"
                      />
                    </div>
                    <div className={`flex items-center ${getConfidenceColor(scanData!.confidence.amount)}`}>
                      {getConfidenceIcon(scanData!.confidence.amount)}
                      <span className="ml-1 text-xs">
                        {Math.round(scanData!.confidence.amount * 100)}%
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-cream rounded-lg border border-sage">
                    <div className="flex items-center">
                      <CalendarIcon className="h-5 w-5 text-wood-brown mr-3" />
                      <input
                        type="date"
                        value={editedData.date}
                        onChange={(e) => handleFieldEdit('date', e.target.value)}
                        className="bg-transparent border-none text-wood-brown focus:outline-none focus:ring-2 focus:ring-olive-green rounded px-2 py-1"
                      />
                    </div>
                    <div className={`flex items-center ${getConfidenceColor(scanData!.confidence.date)}`}>
                      {getConfidenceIcon(scanData!.confidence.date)}
                      <span className="ml-1 text-xs">
                        {Math.round(scanData!.confidence.date * 100)}%
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-cream rounded-lg border border-sage">
                    <div className="flex items-center">
                      <span className="text-wood-brown mr-3">📁</span>
                      <select
                        value={editedData.category}
                        onChange={(e) => handleFieldEdit('category', e.target.value)}
                        className="bg-transparent border-none text-wood-brown focus:outline-none focus:ring-2 focus:ring-olive-green rounded px-2 py-1"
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
                  <label className="block text-sm font-medium text-wood-brown mb-2">
                    Currency
                  </label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="premium-input w-full"
                  >
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                    <option value="GBP">GBP</option>
                    <option value="JPY">JPY</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-wood-brown mb-2">
                    Tags
                  </label>
                  <input
                    type="text"
                    placeholder="Add tags..."
                    className="premium-input w-full"
                  />
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-sm font-medium text-wood-brown mb-2">
                  Notes (optional)
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="premium-input w-full"
                  rows={3}
                  placeholder="Add any additional notes..."
                />
              </div>

              {/* Submit Button */}
              <div className="flex justify-end space-x-3 pt-4">
                <button
                  onClick={onClose}
                  className="premium-btn-secondary"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmit}
                  className="premium-btn"
                >
                  <CheckCircleIcon className="h-4 w-4 mr-2" />
                  Submit Expense
                </button>
              </div>
            </div>
          )}

          {scanStep === 'submit' && (
            <div className="text-center py-12">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-sage rounded-full mb-4">
                <CheckCircleIcon className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-wood-brown mb-2">
                Expense Submitted Successfully!
              </h3>
              <p className="text-wood-brown">
                Your expense has been submitted and is now pending approval
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PremiumSmartScanModal;
