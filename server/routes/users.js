const express = require('express');
const Joi = require('joi');
const User = require('../models/User');
const Company = require('../models/Company');
const { auth, authorize, sameCompany } = require('../middleware/auth');

const router = express.Router();

const createUserSchema = Joi.object({
  firstName: Joi.string().required().min(2).max(50),
  lastName: Joi.string().required().min(2).max(50),
  email: Joi.string().required().email(),
  password: Joi.string().required().min(6),
  role: Joi.string().valid('employee', 'manager', 'admin').required(),
  department: Joi.string().optional(),
  position: Joi.string().optional(),
  managerId: Joi.string().optional()
});

const updateUserSchema = Joi.object({
  firstName: Joi.string().optional().min(2).max(50),
  lastName: Joi.string().optional().min(2).max(50),
  email: Joi.string().optional().email(),
  role: Joi.string().optional().valid('employee', 'manager', 'admin'),
  department: Joi.string().optional(),
  position: Joi.string().optional(),
  managerId: Joi.string().optional(),
  isActive: Joi.boolean().optional()
});

// Get all users (Admin only)
router.get('/', auth, authorize('admin'), async (req, res) => {
  try {
    const users = await User.find({ company: req.user.company._id })
      .populate('manager', 'firstName lastName email')
      .select('-password')
      .sort({ createdAt: -1 });

    res.json({ users });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get users by role (Admin/Manager)
router.get('/role/:role', auth, authorize('admin', 'manager'), async (req, res) => {
  try {
    const { role } = req.params;
    
    if (!['employee', 'manager', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }

    let query = { 
      company: req.user.company._id, 
      role: role,
      isActive: true
    };

    // Managers can only see their team members
    if (req.user.role === 'manager' && role === 'employee') {
      query.manager = req.user._id;
    }

    const users = await User.find(query)
      .populate('manager', 'firstName lastName email')
      .select('-password')
      .sort({ firstName: 1, lastName: 1 });

    res.json({ users });
  } catch (error) {
    console.error('Get users by role error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get team members (Manager only)
router.get('/team', auth, authorize('manager'), async (req, res) => {
  try {
    const teamMembers = await User.find({ 
      manager: req.user._id,
      isActive: true 
    })
    .select('-password')
    .sort({ firstName: 1, lastName: 1 });

    res.json({ users: teamMembers });
  } catch (error) {
    console.error('Get team error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create new user (Admin only)
router.post('/', auth, authorize('admin'), async (req, res) => {
  try {
    const { error, value } = createUserSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ 
        message: 'Validation error', 
        details: error.details[0].message 
      });
    }

    const { firstName, lastName, email, password, role, department, position, managerId } = value;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    // Validate manager if provided
    if (managerId) {
      const manager = await User.findById(managerId);
      if (!manager || manager.company.toString() !== req.user.company._id.toString() || manager.role !== 'manager') {
        return res.status(400).json({ message: 'Invalid manager' });
      }
    }

    // Generate employee ID
    const employeeId = generateEmployeeId(req.user.company.name);

    // Create new user
    const user = new User({
      firstName,
      lastName,
      email,
      password,
      role,
      company: req.user.company._id,
      department,
      position,
      manager: managerId || null,
      employeeId
    });

    await user.save();

    // Return user without password
    const userResponse = await User.findById(user._id)
      .populate('manager', 'firstName lastName email')
      .select('-password');

    res.status(201).json({
      message: 'User created successfully',
      user: userResponse
    });
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update user (Admin only)
router.put('/:id', auth, authorize('admin'), sameCompany, async (req, res) => {
  try {
    const { error, value } = updateUserSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ 
        message: 'Validation error', 
        details: error.details[0].message 
      });
    }

    const userId = req.params.id;
    
    // Don't allow updating own role or deactivating self
    if (userId === req.user._id.toString()) {
      if (value.role || value.isActive === false) {
        return res.status(400).json({ message: 'Cannot modify your own role or deactivate yourself' });
      }
    }

    // Validate manager if provided
    if (value.managerId) {
      const manager = await User.findById(value.managerId);
      if (!manager || manager.company.toString() !== req.user.company._id.toString() || manager.role !== 'manager') {
        return res.status(400).json({ message: 'Invalid manager' });
      }
    }

    // Check email uniqueness if updating email
    if (value.email) {
      const existingUser = await User.findOne({ 
        email: value.email, 
        _id: { $ne: userId } 
      });
      if (existingUser) {
        return res.status(400).json({ message: 'Email already exists' });
      }
    }

    const updateData = { ...value };
    if (value.managerId !== undefined) {
      updateData.manager = value.managerId;
      delete updateData.managerId;
    }

    const user = await User.findByIdAndUpdate(
      userId,
      updateData,
      { new: true, runValidators: true }
    ).populate('manager', 'firstName lastName email').select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      message: 'User updated successfully',
      user
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete user (Admin only) - Soft delete
router.delete('/:id', auth, authorize('admin'), sameCompany, async (req, res) => {
  try {
    const userId = req.params.id;

    // Don't allow deleting self
    if (userId === req.user._id.toString()) {
      return res.status(400).json({ message: 'Cannot delete yourself' });
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { isActive: false },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const userId = req.params.id;
    
    // Users can only view their own profile, admins can view all, managers can view team members
    let canView = false;
    
    if (req.user._id.toString() === userId) {
      canView = true;
    } else if (req.user.role === 'admin') {
      canView = true;
    } else if (req.user.role === 'manager') {
      const teamMember = await User.findOne({ 
        _id: userId, 
        manager: req.user._id 
      });
      canView = !!teamMember;
    }

    if (!canView) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const user = await User.findById(userId)
      .populate('manager', 'firstName lastName email')
      .populate('company', 'name country defaultCurrency')
      .select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ user });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

function generateEmployeeId(companyName) {
  const prefix = companyName.substring(0, 3).toUpperCase();
  const random = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}${random}`;
}

module.exports = router;
