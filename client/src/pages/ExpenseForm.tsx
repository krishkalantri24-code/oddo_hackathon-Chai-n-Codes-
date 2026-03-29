import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { expensesAPI } from '../services/api';
import apiService from '../services/apiService';
import { formatCurrency, convertCurrency } from '../components/CurrencyConverter';
import {
  ArrowLeftIcon,
  CurrencyDollarIcon,
  PhotoIcon,
  CheckCircleIcon,
  DocumentTextIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import { useDropzone } from 'react-dropzone';

interface ExpenseFormData {
  title: string;
  description: string;
  amount: number;
  currency: string;
  category: string;
  date: string;
  tags?: string[];
}

interface OCRData {
  merchant?: string;
  date?: string;
  amount?: number;
  items?: string[];
  confidence?: number;
  category?: string;
}

const ExpenseForm: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [currencies, setCurrencies] = useState<string[]>([]);
  const [exchangeRates, setExchangeRates] = useState<any>({});
  const [convertedAmount, setConvertedAmount] = useState<number | null>(null);
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [ocrData, setOcrData] = useState<OCRData | null>(null);
  const [isScanning, setIsScanning] = useState(false);

  const categories = [
    { value: 'travel', label: 'Travel' },
    { value: 'meals', label: 'Meals' },
    { value: 'accommodation', label: 'Accommodation' },
    { value: 'transportation', label: 'Transportation' },
    { value: 'supplies', label: 'Supplies' },
    { value: 'training', label: 'Training' },
    { value: 'entertainment', label: 'Entertainment' },
    { value: 'office', label: 'Office' },
    { value: 'communication', label: 'Communication' },
    { value: 'other', label: 'Other' }
  ];

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
    control
  } = useForm<ExpenseFormData>({
    defaultValues: {
      currency: user?.company?.defaultCurrency || 'USD',
      date: new Date().toISOString().split('T')[0],
    }
  });

  const watchedAmount = watch('amount');
  const watchedCurrency = watch('currency');
  const baseCurrency = user?.company?.defaultCurrency || 'USD';

  useEffect(() => {
    const fetchCurrenciesAndRates = async () => {
      try {
        // Fetch available currencies
        const response = await apiService.getCountries();
        const uniqueCurrencies = Array.from(new Set(
          response.flatMap((country: any) => {
            if (!country.currencies) return [];
            return country.currencies.map((currency: any) => {
              // Extract currency code from object if needed
              return typeof currency === 'string' ? currency : Object.keys(currency)[0];
            });
          })
        )) as string[];
        setCurrencies(uniqueCurrencies);
        
        // Fetch exchange rates
        const baseCurrency = user?.company?.defaultCurrency || 'INR';
        const rates = await apiService.getExchangeRates(baseCurrency);
        setExchangeRates(rates);
      } catch (err) {
        console.error('Error fetching currencies:', err);
        // Fallback currencies
        setCurrencies(['USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD', 'CHF', 'CNY', 'INR', 'BRL']);
      }
    };
    
    fetchCurrenciesAndRates();
  }, [user?.company?.defaultCurrency]);

  useEffect(() => {
    if (watchedAmount && watchedCurrency && exchangeRates.rates) {
      const amount = parseFloat(watchedAmount.toString());
      if (watchedCurrency === baseCurrency) {
        setConvertedAmount(amount);
      } else {
        const converted = convertCurrency(amount, watchedCurrency.toString(), baseCurrency);
        setConvertedAmount(converted);
      }
    } else {
      setConvertedAmount(null);
    }
  }, [watchedAmount, watchedCurrency, exchangeRates, baseCurrency]);

  useEffect(() => {
    if (ocrData) {
      // Auto-fill form with OCR data
      if (ocrData.merchant) {
        setValue('title', ocrData.merchant);
      }
      if (ocrData.amount) {
        setValue('amount', ocrData.amount);
      }
      if (ocrData.category) {
        setValue('category', ocrData.category);
      }
      if (ocrData.date) {
        // Try to parse the date from OCR
        const parsedDate = new Date(ocrData.date);
        if (!isNaN(parsedDate.getTime())) {
          setValue('date', parsedDate.toISOString().split('T')[0]);
        }
      }
    }
  }, [ocrData, setValue]);

  const onDrop = async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      setReceiptFile(file);
      await scanReceipt(file);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.gif'],
      'application/pdf': ['.pdf']
    },
    maxFiles: 1
  });

  const removeReceipt = () => {
    setReceiptFile(null);
    setOcrData(null);
  };

  const scanReceipt = async (file: File) => {
    try {
      setIsScanning(true);
      const formData = new FormData();
      formData.append('receipt', file);

      const response = await apiService.scanReceipt(formData);
      const extracted = response.data.ocrData.extracted;
      
      setOcrData(extracted);
    } catch (error) {
      console.error('Error scanning receipt:', error);
      setError('Failed to scan receipt. You can still submit the expense manually.');
    } finally {
      setIsScanning(false);
    }
  };

  const onSubmit = async (data: ExpenseFormData) => {
    try {
      setIsLoading(true);
      setError('');

      const formData = new FormData();
      
      // Add form fields
      Object.keys(data).forEach(key => {
        if (data[key as keyof ExpenseFormData]) {
          formData.append(key, data[key as keyof ExpenseFormData] as string);
        }
      });

      // Add receipt file if available
      if (receiptFile) {
        formData.append('receipt', receiptFile);
      }

      // Add OCR data if available
      if (ocrData) {
        formData.append('ocrData', JSON.stringify(ocrData));
      }

      await expensesAPI.create(formData);
      navigate('/expenses');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to submit expense');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center">
        <button
          onClick={() => navigate('/expenses')}
          className="mr-4 p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100"
        >
          <ArrowLeftIcon className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">New Expense</h1>
          <p className="mt-1 text-sm text-gray-600">
            Submit a new expense report for approval
          </p>
        </div>
      </div>

      {error && (
        <div className="bg-error-50 border border-error-200 text-error-600 px-4 py-3 rounded-md">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Main Form */}
          <div className="space-y-6">
            {/* Basic Information */}
            <div className="card">
              <div className="card-header">
                <h3 className="text-lg font-medium text-gray-900">Expense Details</h3>
              </div>
              <div className="card-body space-y-4">
                <div>
                  <label htmlFor="title" className="block text-sm font-medium text-gray-700">
                    Expense Title *
                  </label>
                  <input
                    {...register('title', {
                      required: 'Expense title is required',
                      minLength: {
                        value: 3,
                        message: 'Title must be at least 3 characters',
                      },
                    })}
                    type="text"
                    className="mt-1 input-field"
                    placeholder="e.g., Client Lunch Meeting"
                  />
                  {errors.title && (
                    <p className="mt-1 text-sm text-error-600">{errors.title.message}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="amount" className="block text-sm font-medium text-gray-700">
                      Amount *
                    </label>
                    <div className="mt-1">
                      <input
                        {...register('amount', {
                          required: 'Amount is required',
                          min: { value: 0.01, message: 'Amount must be greater than 0' }
                        })}
                        type="number"
                        step="0.01"
                        className="input-field"
                        placeholder="0.00"
                      />
                      {errors.amount && (
                        <p className="mt-1 text-sm text-error-600">{errors.amount.message}</p>
                      )}
                      {convertedAmount && watchedCurrency !== baseCurrency && (
                        <p className="mt-1 text-sm text-gray-500">
                          ≈ {formatCurrency(convertedAmount, baseCurrency)} {baseCurrency}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="currency" className="block text-sm font-medium text-gray-700">
                      Currency *
                    </label>
                    <select
                      {...register('currency', {
                        required: 'Currency is required',
                      })}
                      className="mt-1 input-field"
                    >
                      {currencies.map(currency => (
                        <option key={currency} value={currency}>
                          {currency}
                        </option>
                      ))}
                    </select>
                    {errors.currency && (
                      <p className="mt-1 text-sm text-error-600">{errors.currency.message}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="category" className="block text-sm font-medium text-gray-700">
                      Category *
                    </label>
                    <select
                      {...register('category', {
                        required: 'Category is required',
                      })}
                      className="mt-1 input-field"
                    >
                      <option value="">Select a category</option>
                      {categories.map(category => (
                        <option key={category.value} value={category.value}>
                          {category.label}
                        </option>
                      ))}
                    </select>
                    {errors.category && (
                      <p className="mt-1 text-sm text-error-600">{errors.category.message}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="date" className="block text-sm font-medium text-gray-700">
                      Date *
                    </label>
                    <input
                      {...register('date', {
                        required: 'Date is required',
                      })}
                      type="date"
                      className="mt-1 input-field"
                      max={new Date().toISOString().split('T')[0]}
                    />
                    {errors.date && (
                      <p className="mt-1 text-sm text-error-600">{errors.date.message}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="description" className="block text-sm font-medium text-gray-700">
                    Description *
                  </label>
                  <textarea
                    {...register('description', {
                      required: 'Description is required',
                      minLength: {
                        value: 10,
                        message: 'Description must be at least 10 characters',
                      },
                    })}
                    rows={4}
                    className="mt-1 input-field"
                    placeholder="Provide details about this expense..."
                  />
                  {errors.description && (
                    <p className="mt-1 text-sm text-error-600">{errors.description.message}</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Receipt Upload */}
          <div className="space-y-6">
            <div className="card">
              <div className="card-header">
                <h3 className="text-lg font-medium text-gray-900">Receipt</h3>
                <p className="text-sm text-gray-600">
                  Upload a receipt for automatic expense extraction
                </p>
              </div>
              <div className="card-body">
                {!receiptFile ? (
                  <div
                    {...getRootProps()}
                    className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${
                      isDragActive
                        ? 'border-primary-400 bg-primary-50'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    <input {...getInputProps()} />
                    <div className="w-12 h-12 text-gray-400 mx-auto"></div>
                    <div className="mt-4">
                      <p className="text-sm text-gray-600">
                        {isDragActive
                          ? 'Drop the receipt here...'
                          : 'Drag and drop a receipt here, or click to select'}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        Supports: JPG, PNG, GIF, PDF (max 5MB)
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center">
                        <DocumentTextIcon className="h-8 w-8 text-gray-400 mr-3" />
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            {receiptFile.name}
                          </p>
                          <p className="text-xs text-gray-500">
                            {(receiptFile.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={removeReceipt}
                        className="p-1 rounded-md text-gray-400 hover:text-gray-500"
                      >
                        <XMarkIcon className="h-5 w-5" />
                      </button>
                    </div>

                    {isScanning && (
                      <div className="text-center py-4">
                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-600 mx-auto"></div>
                        <p className="mt-2 text-sm text-gray-600">Scanning receipt...</p>
                      </div>
                    )}

                    {ocrData && (
                      <div className="bg-success-50 border border-success-200 rounded-lg p-4">
                        <h4 className="text-sm font-medium text-success-800 mb-2">
                          Receipt Information Extracted
                        </h4>
                        <div className="text-sm text-success-700 space-y-1">
                          {ocrData.merchant && (
                            <p><strong>Merchant:</strong> {ocrData.merchant}</p>
                          )}
                          {ocrData.amount && (
                            <p><strong>Amount:</strong> ${ocrData.amount.toFixed(2)}</p>
                          )}
                          {ocrData.category && (
                            <p><strong>Suggested Category:</strong> {ocrData.category}</p>
                          )}
                          {ocrData.confidence && (
                            <p><strong>Confidence:</strong> {ocrData.confidence}%</p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Workflow Info */}
            <div className="card">
              <div className="card-header">
                <h3 className="text-lg font-medium text-gray-900">Approval Workflow</h3>
              </div>
              <div className="card-body">
                <div className="text-sm text-gray-600">
                  <p className="mb-2">
                    This expense will follow the company's approval workflow:
                  </p>
                  <div className="space-y-2">
                    <div className="flex items-center">
                      <div className="w-4 h-4 bg-primary-500 rounded-full mr-2"></div>
                      <span>Submitted by you</span>
                    </div>
                    <div className="flex items-center">
                      <div className="w-4 h-4 bg-warning-500 rounded-full mr-2"></div>
                      <span>Manager review</span>
                    </div>
                    <div className="flex items-center">
                      <div className="w-4 h-4 bg-success-500 rounded-full mr-2"></div>
                      <span>Final approval</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Form Actions */}
        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={() => navigate('/expenses')}
            className="btn btn-secondary"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isLoading}
            className="btn btn-primary disabled:opacity-50"
          >
            {isLoading ? 'Submitting...' : 'Submit Expense'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ExpenseForm;
