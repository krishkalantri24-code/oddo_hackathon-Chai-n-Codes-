const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  currency: {
    type: String,
    required: true,
    default: 'USD'
  },
  amountInDefaultCurrency: {
    type: Number,
    required: true
  },
  category: {
    type: String,
    required: true,
    enum: [
      'travel', 'meals', 'accommodation', 'transportation', 
      'supplies', 'training', 'entertainment', 'office', 
      'communication', 'other'
    ]
  },
  date: {
    type: Date,
    required: true
  },
  receipt: {
    filename: String,
    originalName: String,
    path: String,
    size: Number,
    mimeType: String,
    ocrData: {
      merchant: String,
      date: String,
      amount: String,
      items: [String],
      confidence: Number
    }
  },
  employee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  company: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'escalated'],
    default: 'pending'
  },
  approvalWorkflow: [{
    approver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'skipped'],
      default: 'pending'
    },
    actionDate: Date,
    comments: String,
    step: Number
  }],
  currentApprovalStep: {
    type: Number,
    default: 0
  },
  finalApprover: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  rejectionReason: {
    type: String,
    default: null
  },
  submittedAt: {
    type: Date,
    default: Date.now
  },
  approvedAt: Date,
  rejectedAt: Date,
  tags: [String],
  metadata: {
    ip: String,
    userAgent: String,
    location: String
  }
});

expenseSchema.pre('save', function(next) {
  if (this.isNew && !this.amountInDefaultCurrency) {
    this.amountInDefaultCurrency = this.amount;
  }
  next();
});

expenseSchema.virtual('isPending').get(function() {
  return this.status === 'pending';
});

expenseSchema.virtual('isApproved').get(function() {
  return this.status === 'approved';
});

expenseSchema.virtual('isRejected').get(function() {
  return this.status === 'rejected';
});

expenseSchema.set('toJSON', {
  virtuals: true,
  transform: function(doc, ret) {
    delete ret.__v;
    return ret;
  }
});

module.exports = mongoose.model('Expense', expenseSchema);
