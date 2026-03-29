const express = require('express');
const Joi = require('joi');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Expense = require('../models/Expense');
const ApprovalRule = require('../models/ApprovalRule');
const User = require('../models/User');
const { auth, authorize } = require('../middleware/auth');
const { processApprovalWorkflow } = require('../services/approvalService');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadPath = 'uploads/receipts';
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 5242880 // 5MB
  },
  fileFilter: function (req, file, cb) {
    const allowedTypes = /jpeg|jpg|png|gif|pdf/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image and PDF files are allowed'));
    }
  }
});

const createExpenseSchema = Joi.object({
  title: Joi.string().required().min(3).max(200),
  description: Joi.string().required().min(10).max(1000),
  amount: Joi.number().required().min(0.01).max(999999),
  currency: Joi.string().required().length(3),
  category: Joi.string().required().valid('travel', 'meals', 'accommodation', 'transportation', 'supplies', 'training', 'entertainment', 'office', 'communication', 'other'),
  date: Joi.date().required().max('now'),
  tags: Joi.array().items(Joi.string().max(50)).optional()
});

const updateExpenseSchema = Joi.object({
  title: Joi.string().optional().min(3).max(200),
  description: Joi.string().optional().min(10).max(1000),
  amount: Joi.number().optional().min(0.01).max(999999),
  currency: Joi.string().optional().length(3),
  category: Joi.string().optional().valid('travel', 'meals', 'accommodation', 'transportation', 'supplies', 'training', 'entertainment', 'office', 'communication', 'other'),
  date: Joi.date().optional().max('now'),
  tags: Joi.array().items(Joi.string().max(50)).optional()
});

// Get expenses (filtered by role)
router.get('/', auth, async (req, res) => {
  try {
    const { status, category, startDate, endDate, page = 1, limit = 10 } = req.query;
    
    let query = { company: req.user.company._id };
    
    // Filter by role
    if (req.user.role === 'employee') {
      query.employee = req.user._id;
    } else if (req.user.role === 'manager') {
      // Managers can see their team's expenses and all pending expenses
      const teamMemberIds = await User.find({ manager: req.user._id }).distinct('_id');
      query.$or = [
        { employee: { $in: teamMemberIds } },
        { 
          status: 'pending',
          'approvalWorkflow.approver': req.user._id
        }
      ];
    }
    // Admins can see all company expenses

    // Apply filters
    if (status) query.status = status;
    if (category) query.category = category;
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const expenses = await Expense.find(query)
      .populate('employee', 'firstName lastName email employeeId')
      .populate('approvalWorkflow.approver', 'firstName lastName email')
      .populate('finalApprover', 'firstName lastName email')
      .sort({ submittedAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Expense.countDocuments(query);

    res.json({
      expenses,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get expenses error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get expense by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id)
      .populate('employee', 'firstName lastName email employeeId')
      .populate('approvalWorkflow.approver', 'firstName lastName email')
      .populate('finalApprover', 'firstName lastName email')
      .populate('company', 'name defaultCurrency');

    if (!expense) {
      return res.status(404).json({ message: 'Expense not found' });
    }

    // Check access permissions
    let canView = false;
    
    if (req.user.role === 'admin' && expense.company._id.toString() === req.user.company._id.toString()) {
      canView = true;
    } else if (req.user.role === 'manager') {
      // Manager can view if it's their team member or they're an approver
      const isTeamMember = expense.employee._id.toString() === req.user._id.toString() ||
                          expense.employee.manager?.toString() === req.user._id.toString();
      const isApprover = expense.approvalWorkflow.some(step => 
        step.approver._id.toString() === req.user._id.toString()
      );
      canView = isTeamMember || isApprover;
    } else if (req.user.role === 'employee') {
      // Employee can only view their own expenses
      canView = expense.employee._id.toString() === req.user._id.toString();
    }

    if (!canView) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json({ expense });
  } catch (error) {
    console.error('Get expense error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create new expense
router.post('/', auth, upload.single('receipt'), async (req, res) => {
  try {
    const { error, value } = createExpenseSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ 
        message: 'Validation error', 
        details: error.details[0].message 
      });
    }

    const { title, description, amount, currency, category, date, tags } = value;

    // Convert amount to default currency
    const amountInDefaultCurrency = await convertCurrency(
      amount, 
      currency, 
      req.user.company.defaultCurrency
    );

    // Create expense
    const expense = new Expense({
      title,
      description,
      amount,
      currency,
      amountInDefaultCurrency,
      category,
      date: new Date(date),
      tags: tags || [],
      employee: req.user._id,
      company: req.user.company._id,
      metadata: {
        ip: req.ip,
        userAgent: req.get('User-Agent')
      }
    });

    // Add receipt if uploaded
    if (req.file) {
      expense.receipt = {
        filename: req.file.filename,
        originalName: req.file.originalname,
        path: req.file.path,
        size: req.file.size,
        mimeType: req.file.mimeType
      };
    }

    await expense.save();

    // Process approval workflow
    await processApprovalWorkflow(expense, req.user.company._id);

    // Get updated expense with workflow
    const updatedExpense = await Expense.findById(expense._id)
      .populate('employee', 'firstName lastName email employeeId')
      .populate('approvalWorkflow.approver', 'firstName lastName email');

    res.status(201).json({
      message: 'Expense submitted successfully',
      expense: updatedExpense
    });
  } catch (error) {
    console.error('Create expense error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update expense (only if pending)
router.put('/:id', auth, async (req, res) => {
  try {
    const { error, value } = updateExpenseSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ 
        message: 'Validation error', 
        details: error.details[0].message 
      });
    }

    const expense = await Expense.findById(req.params.id);
    if (!expense) {
      return res.status(404).json({ message: 'Expense not found' });
    }

    // Check if user can edit (only employee who submitted and only if pending)
    if (expense.employee.toString() !== req.user._id.toString() || 
        expense.status !== 'pending') {
      return res.status(403).json({ message: 'Cannot edit this expense' });
    }

    // Update fields
    Object.keys(value).forEach(key => {
      expense[key] = value[key];
    });

    // Recalculate amount in default currency if amount or currency changed
    if (value.amount || value.currency) {
      expense.amountInDefaultCurrency = await convertCurrency(
        expense.amount,
        expense.currency,
        req.user.company.defaultCurrency
      );
    }

    await expense.save();

    const updatedExpense = await Expense.findById(expense._id)
      .populate('employee', 'firstName lastName email employeeId')
      .populate('approvalWorkflow.approver', 'firstName lastName email');

    res.json({
      message: 'Expense updated successfully',
      expense: updatedExpense
    });
  } catch (error) {
    console.error('Update expense error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Approve expense
router.put('/:id/approve', auth, async (req, res) => {
  try {
    const { comments } = req.body;
    
    const expense = await Expense.findById(req.params.id)
      .populate('approvalWorkflow.approver');

    if (!expense) {
      return res.status(404).json({ message: 'Expense not found' });
    }

    // Check if user is an approver for current step
    const currentStep = expense.approvalWorkflow[expense.currentApprovalStep];
    if (!currentStep || currentStep.approver._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You are not an approver for this expense' });
    }

    if (currentStep.status !== 'pending') {
      return res.status(400).json({ message: 'This step has already been processed' });
    }

    // Update current step
    currentStep.status = 'approved';
    currentStep.actionDate = new Date();
    currentStep.comments = comments;

    // Check if this is the final approval
    if (expense.currentApprovalStep === expense.approvalWorkflow.length - 1) {
      expense.status = 'approved';
      expense.approvedAt = new Date();
      expense.finalApprover = req.user._id;
    } else {
      // Move to next step
      expense.currentApprovalStep += 1;
    }

    await expense.save();

    const updatedExpense = await Expense.findById(expense._id)
      .populate('employee', 'firstName lastName email employeeId')
      .populate('approvalWorkflow.approver', 'firstName lastName email')
      .populate('finalApprover', 'firstName lastName email');

    res.json({
      message: 'Expense approved successfully',
      expense: updatedExpense
    });
  } catch (error) {
    console.error('Approve expense error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Reject expense
router.put('/:id/reject', auth, async (req, res) => {
  try {
    const { comments, reason } = req.body;
    
    if (!comments && !reason) {
      return res.status(400).json({ message: 'Rejection reason is required' });
    }

    const expense = await Expense.findById(req.params.id)
      .populate('approvalWorkflow.approver');

    if (!expense) {
      return res.status(404).json({ message: 'Expense not found' });
    }

    // Check if user is an approver for current step
    const currentStep = expense.approvalWorkflow[expense.currentApprovalStep];
    if (!currentStep || currentStep.approver._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You are not an approver for this expense' });
    }

    if (currentStep.status !== 'pending') {
      return res.status(400).json({ message: 'This step has already been processed' });
    }

    // Update expense
    expense.status = 'rejected';
    expense.rejectedAt = new Date();
    expense.rejectionReason = reason || comments;
    
    // Update current step
    currentStep.status = 'rejected';
    currentStep.actionDate = new Date();
    currentStep.comments = comments;

    await expense.save();

    const updatedExpense = await Expense.findById(expense._id)
      .populate('employee', 'firstName lastName email employeeId')
      .populate('approvalWorkflow.approver', 'firstName lastName email');

    res.json({
      message: 'Expense rejected successfully',
      expense: updatedExpense
    });
  } catch (error) {
    console.error('Reject expense error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get expenses awaiting approval
router.get('/pending/approvals', auth, authorize('manager', 'admin'), async (req, res) => {
  try {
    const expenses = await Expense.find({
      company: req.user.company._id,
      status: 'pending',
      'approvalWorkflow.approver': req.user._id,
      'approvalWorkflow.status': 'pending'
    })
    .populate('employee', 'firstName lastName email employeeId')
    .populate('approvalWorkflow.approver', 'firstName lastName email')
    .sort({ submittedAt: -1 });

    res.json({ expenses });
  } catch (error) {
    console.error('Get pending approvals error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Helper function for currency conversion (placeholder - would integrate with real API)
async function convertCurrency(amount, fromCurrency, toCurrency) {
  if (fromCurrency === toCurrency) {
    return amount;
  }
  
  try {
    // This would integrate with a real currency conversion API
    // For now, return the same amount
    return amount;
  } catch (error) {
    console.error('Currency conversion error:', error);
    return amount;
  }
}

module.exports = router;
