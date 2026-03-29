const jwt = require('jsonwebtoken');
const User = require('../models/User');

const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ message: 'No token, authorization denied' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).populate('company');
    
    if (!user || !user.isActive) {
      return res.status(401).json({ message: 'Token is not valid' });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(401).json({ message: 'Token is not valid' });
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        message: 'Access denied. Insufficient permissions.' 
      });
    }
    next();
  };
};

const sameCompany = async (req, res, next) => {
  try {
    if (req.user.role === 'admin') {
      return next();
    }

    const targetUserId = req.params.id || req.body.userId;
    const targetUser = await User.findById(targetUserId);
    
    if (!targetUser || targetUser.company.toString() !== req.user.company.toString()) {
      return res.status(403).json({ 
        message: 'Access denied. Different company.' 
      });
    }

    next();
  } catch (error) {
    console.error('Same company middleware error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { auth, authorize, sameCompany };
