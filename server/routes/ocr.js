const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { createWorker } = require('tesseract.js');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Configure multer for OCR uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadPath = 'uploads/ocr';
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'ocr-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5242880 // 5MB
  },
  fileFilter: function (req, file, cb) {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed for OCR'));
    }
  }
});

// Scan receipt with OCR
router.post('/scan-receipt', auth, upload.single('receipt'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No receipt file provided' });
    }

    const worker = await createWorker('eng');
    
    try {
      const { data: { text, confidence } } = await worker.recognize(req.file.path);
      
      // Extract information from OCR text
      const extractedData = await this.extractReceiptInfo(text);
      
      // Clean up temporary file
      fs.unlinkSync(req.file.path);
      
      res.json({
        message: 'OCR scan completed successfully',
        ocrData: {
          rawText: text,
          confidence: confidence,
          extracted: extractedData
        }
      });
      
    } catch (ocrError) {
      console.error('OCR processing error:', ocrError);
      res.status(500).json({ 
        message: 'OCR processing failed',
        error: ocrError.message 
      });
    } finally {
      await worker.terminate();
    }
    
  } catch (error) {
    console.error('OCR scan error:', error);
    res.status(500).json({ message: 'Server error during OCR scan' });
  }
});

// Extract structured information from OCR text
async function extractReceiptInfo(text) {
  const extracted = {
    merchant: null,
    date: null,
    amount: null,
    items: [],
    confidence: 0
  };

  try {
    // Extract merchant name (usually at the top)
    const lines = text.split('\n').filter(line => line.trim().length > 0);
    if (lines.length > 0) {
      extracted.merchant = lines[0].trim();
    }

    // Extract date using regex patterns
    const datePatterns = [
      /\b\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}\b/g,
      /\b\d{4}[\/\-]\d{1,2}[\/\-]\d{1,2}\b/g,
      /\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{1,2},?\s+\d{4}\b/gi
    ];

    for (const pattern of datePatterns) {
      const match = text.match(pattern);
      if (match) {
        extracted.date = match[0];
        break;
      }
    }

    // Extract amount using regex patterns
    const amountPatterns = [
      /\$\s*\d+(?:,\d{3})*(?:\.\d{2})?/g,
      /\d+(?:,\d{3})*(?:\.\d{2})?\s*(?:USD|EUR|GBP|CAD|AUD|JPY|INR)/gi,
      /Total\s*[:\-]?\s*\$?\s*\d+(?:,\d{3})*(?:\.\d{2})?/gi,
      /Amount\s*[:\-]?\s*\$?\s*\d+(?:,\d{3})*(?:\.\d{2})?/gi
    ];

    for (const pattern of amountPatterns) {
      const matches = text.match(pattern);
      if (matches) {
        // Clean and parse the amount
        const amountStr = matches[matches.length - 1].replace(/[^\d.,]/g, '');
        extracted.amount = parseFloat(amountStr.replace(/,/g, ''));
        if (!isNaN(extracted.amount)) {
          break;
        }
      }
    }

    // Extract items (lines that look like menu items)
    const itemPatterns = [
      /^\s*[^$]*\$\d+(?:,\d{3})*(?:\.\d{2})?\s*$/gm,
      /^\s*\d+\s+.*\$\d+(?:,\d{3})*(?:\.\d{2})?\s*$/gm
    ];

    for (const pattern of itemPatterns) {
      const matches = text.match(pattern);
      if (matches) {
        extracted.items = matches.map(line => line.trim()).slice(0, 10); // Limit to 10 items
        break;
      }
    }

    // Calculate confidence based on what we extracted
    let confidenceScore = 0;
    if (extracted.merchant) confidenceScore += 25;
    if (extracted.date) confidenceScore += 25;
    if (extracted.amount && !isNaN(extracted.amount)) confidenceScore += 35;
    if (extracted.items.length > 0) confidenceScore += 15;

    extracted.confidence = Math.min(confidenceScore, 100);

    // Try to categorize the expense based on merchant and items
    extracted.category = categorizeExpense(extracted.merchant, extracted.items);

  } catch (error) {
    console.error('Error extracting receipt info:', error);
  }

  return extracted;
}

// Categorize expense based on merchant and items
function categorizeExpense(merchant, items) {
  if (!merchant && !items) return 'other';

  const text = `${merchant || ''} ${items.join(' ')}`.toLowerCase();

  // Travel related
  if (/hotel|airline|airport|taxi|uber|lyft|rental car|train|bus|travel/gi.test(text)) {
    return 'travel';
  }

  // Meals and restaurants
  if (/restaurant|cafe|diner|bistro|pizza|burger|food|meal|breakfast|lunch|dinner/gi.test(text)) {
    return 'meals';
  }

  // Transportation
  if (/gas|fuel|parking|metro|subway|transport/gi.test(text)) {
    return 'transportation';
  }

  // Office supplies
  if (/office|staples|paper|pen|printer|computer|software/gi.test(text)) {
    return 'office';
  }

  // Training and education
  if (/course|training|education|conference|seminar|workshop/gi.test(text)) {
    return 'training';
  }

  // Entertainment
  if (/movie|theater|concert|sports|entertainment|netflix|spotify/gi.test(text)) {
    return 'entertainment';
  }

  // Communication
  if (/phone|internet|wifi|mobile|verizon|at\\&t|t-mobile/gi.test(text)) {
    return 'communication';
  }

  // Accommodation
  if (/hotel|motel|airbnb|booking|accommodation|lodging/gi.test(text)) {
    return 'accommodation';
  }

  return 'other';
}

// Extract receipt info helper function
router.extractReceiptInfo = extractReceiptInfo;

module.exports = router;
