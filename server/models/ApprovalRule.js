const mongoose = require('mongoose');

const approvalRuleSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  company: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  conditions: {
    amountRange: {
      min: Number,
      max: Number
    },
    categories: [{
      type: String,
      enum: [
        'travel', 'meals', 'accommodation', 'transportation', 
        'supplies', 'training', 'entertainment', 'office', 
        'communication', 'other'
      ]
    }],
    departments: [String],
    roles: [{
      type: String,
      enum: ['employee', 'manager', 'admin']
    }]
  },
  approvalFlow: {
    type: {
      type: String,
      enum: ['sequential', 'parallel', 'conditional'],
      default: 'sequential'
    },
    steps: [{
      approverRole: {
        type: String,
        enum: ['manager', 'admin', 'specific_user'],
        required: true
      },
      specificUser: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      isOptional: {
        type: Boolean,
        default: false
      },
      timeLimit: {
        type: Number, // in hours
        default: 72
      }
    }]
  },
  conditionalRules: {
    type: {
      type: String,
      enum: ['percentage', 'specific_approver', 'hybrid'],
      default: 'percentage'
    },
    percentageRule: {
      requiredApprovals: {
        type: Number,
        min: 1,
        max: 100
      },
      totalApprovers: {
        type: Number,
        min: 1
      }
    },
    specificApproverRule: {
      approverId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
      },
      autoApproves: {
        type: Boolean,
        default: true
      }
    },
    hybridRule: {
      percentageRequired: {
        type: Number,
        min: 1,
        max: 100
      },
      specificApprovers: [{
        approverId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User'
        },
        weight: {
          type: Number,
          default: 1
        }
      }],
      operator: {
        type: String,
        enum: ['AND', 'OR'],
        default: 'OR'
      }
    }
  },
  escalationRules: {
    enabled: {
      type: Boolean,
      default: false
    },
    timeLimit: {
      type: Number, // in hours
      default: 48
    },
    escalateTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  priority: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
});

approvalRuleSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

approvalRuleSchema.index({ company: 1, isActive: 1, priority: -1 });

module.exports = mongoose.model('ApprovalRule', approvalRuleSchema);
