const express = require('express');
const { getAllExpenses, createExpense, findExpenseById, updateExpense, findUserById } = require('../db');
const router = express.Router();

// Get all expenses
router.get('/', (req, res) => {
  try {
    const expenses = getAllExpenses();
    
    // Enrich expenses with user information
    const enrichedExpenses = expenses.map(expense => {
      const user = findUserById(expense.user);
      return {
        ...expense,
        employee: user ? {
          _id: user._id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          employeeId: user.employeeId
        } : null,
        currency: expense.currency || 'USD',
        amountInDefaultCurrency: expense.amountInDefaultCurrency || expense.amount
      };
    });
    
    // Return data in the expected format
    res.json({
      expenses: enrichedExpenses,
      pagination: {
        page: 1,
        limit: 10,
        total: enrichedExpenses.length,
        pages: 1
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching expenses' });
  }
});

// Get expense by ID
router.get('/:id', (req, res) => {
  try {
    const expense = findExpenseById(req.params.id);
    if (!expense) {
      return res.status(404).json({ message: 'Expense not found' });
    }
    
    // Enrich with user information
    const user = findUserById(expense.user);
    const enrichedExpense = {
      ...expense,
      employee: user ? {
        _id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        employeeId: user.employeeId
      } : null,
      currency: expense.currency || 'USD',
      amountInDefaultCurrency: expense.amountInDefaultCurrency || expense.amount
    };
    
    res.json(enrichedExpense);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching expense' });
  }
});

// Create expense
router.post('/', (req, res) => {
  try {
    const expense = createExpense(req.body);
    res.status(201).json(expense);
  } catch (error) {
    res.status(500).json({ message: 'Error creating expense' });
  }
});

// Update expense
router.put('/:id', (req, res) => {
  try {
    const expense = updateExpense(req.params.id, req.body);
    if (!expense) {
      return res.status(404).json({ message: 'Expense not found' });
    }
    res.json(expense);
  } catch (error) {
    res.status(500).json({ message: 'Error updating expense' });
  }
});

// Approve expense
router.put('/:id/approve', (req, res) => {
  try {
    const expense = updateExpense(req.params.id, { 
      status: 'approved', 
      approvedAt: new Date(),
      approvedBy: req.body.approvedBy,
      comments: req.body.comments 
    });
    if (!expense) {
      return res.status(404).json({ message: 'Expense not found' });
    }
    res.json(expense);
  } catch (error) {
    res.status(500).json({ message: 'Error approving expense' });
  }
});

// Reject expense
router.put('/:id/reject', (req, res) => {
  try {
    const expense = updateExpense(req.params.id, { 
      status: 'rejected', 
      rejectedAt: new Date(),
      rejectedBy: req.body.rejectedBy,
      comments: req.body.comments,
      reason: req.body.reason 
    });
    if (!expense) {
      return res.status(404).json({ message: 'Expense not found' });
    }
    res.json(expense);
  } catch (error) {
    res.status(500).json({ message: 'Error rejecting expense' });
  }
});

// Get pending approvals
router.get('/pending/approvals', (req, res) => {
  try {
    const expenses = getAllExpenses();
    const pendingExpenses = expenses.filter(expense => expense.status === 'pending');
    
    // Enrich expenses with user information
    const enrichedExpenses = pendingExpenses.map(expense => {
      const user = findUserById(expense.user);
      return {
        ...expense,
        employee: user ? {
          _id: user._id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          employeeId: user.employeeId
        } : null,
        currency: expense.currency || 'USD',
        amountInDefaultCurrency: expense.amountInDefaultCurrency || expense.amount
      };
    });
    
    res.json(enrichedExpenses);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching pending approvals' });
  }
});

module.exports = router;
