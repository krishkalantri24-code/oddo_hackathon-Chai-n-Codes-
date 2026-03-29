const express = require('express');
const router = express.Router();

// Mock OCR scan
router.post('/scan-receipt', (req, res) => {
  try {
    // Simulate OCR processing
    setTimeout(() => {
      const mockData = {
        merchant: 'Coffee Shop',
        amount: 15.50,
        date: new Date().toISOString().split('T')[0],
        category: 'Food & Beverage',
        description: 'Coffee and pastry',
        confidence: 0.95
      };
      
      res.json({
        success: true,
        data: mockData,
        message: 'Receipt scanned successfully'
      });
    }, 1000);
  } catch (error) {
    res.status(500).json({ message: 'Error scanning receipt' });
  }
});

module.exports = router;
