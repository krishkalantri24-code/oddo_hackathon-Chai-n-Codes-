const express = require('express');
const router = express.Router();

// Simple countries data
const countries = [
  { name: 'United States', code: 'US', currency: 'USD' },
  { name: 'United Kingdom', code: 'GB', currency: 'GBP' },
  { name: 'Canada', code: 'CA', currency: 'CAD' },
  { name: 'Australia', code: 'AU', currency: 'AUD' },
  { name: 'Germany', code: 'DE', currency: 'EUR' },
  { name: 'France', code: 'FR', currency: 'EUR' },
  { name: 'Japan', code: 'JP', currency: 'JPY' },
  { name: 'China', code: 'CN', currency: 'CNY' },
  { name: 'India', code: 'IN', currency: 'INR' },
  { name: 'Brazil', code: 'BR', currency: 'BRL' },
  { name: 'Mexico', code: 'MX', currency: 'MXN' },
  { name: 'Spain', code: 'ES', currency: 'EUR' },
  { name: 'Italy', code: 'IT', currency: 'EUR' },
  { name: 'Netherlands', code: 'NL', currency: 'EUR' },
  { name: 'Switzerland', code: 'CH', currency: 'CHF' },
  { name: 'Sweden', code: 'SE', currency: 'SEK' },
  { name: 'Norway', code: 'NO', currency: 'NOK' },
  { name: 'Denmark', code: 'DK', currency: 'DKK' },
  { name: 'Singapore', code: 'SG', currency: 'SGD' },
  { name: 'South Korea', code: 'KR', currency: 'KRW' }
];

// Get all countries
router.get('/', (req, res) => {
  res.json({ countries });
});

// Get exchange rates
router.get('/exchange-rates/:baseCurrency', (req, res) => {
  const { baseCurrency } = req.params;
  
  // Mock exchange rates
  const exchangeRates = {
    USD: { EUR: 0.85, GBP: 0.73, JPY: 110.0, CAD: 1.25, AUD: 1.35 },
    EUR: { USD: 1.18, GBP: 0.86, JPY: 129.0, CAD: 1.47, AUD: 1.59 },
    GBP: { USD: 1.37, EUR: 1.16, JPY: 150.0, CAD: 1.71, AUD: 1.85 }
  };
  
  const rates = exchangeRates[baseCurrency] || exchangeRates.USD;
  res.json({ baseCurrency, rates });
});

// Convert currency
router.post('/convert', (req, res) => {
  const { amount, from, to } = req.body;
  
  // Mock conversion rates
  const rates = {
    'USD-EUR': 0.85,
    'USD-GBP': 0.73,
    'USD-JPY': 110.0,
    'USD-CAD': 1.25,
    'USD-AUD': 1.35,
    'EUR-USD': 1.18,
    'EUR-GBP': 0.86,
    'EUR-JPY': 129.0,
    'EUR-CAD': 1.47,
    'EUR-AUD': 1.59
  };
  
  const rate = rates[`${from}-${to}`] || 1;
  const convertedAmount = amount * rate;
  
  res.json({ amount, from, to, convertedAmount, rate });
});

// Get currencies
router.get('/currencies', (req, res) => {
  const currencies = [
    { code: 'USD', name: 'US Dollar', symbol: '$' },
    { code: 'EUR', name: 'Euro', symbol: '€' },
    { code: 'GBP', name: 'British Pound', symbol: '£' },
    { code: 'JPY', name: 'Japanese Yen', symbol: '¥' },
    { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$' },
    { code: 'AUD', name: 'Australian Dollar', symbol: 'A$' },
    { code: 'CHF', name: 'Swiss Franc', symbol: 'Fr' },
    { code: 'CNY', name: 'Chinese Yuan', symbol: '¥' },
    { code: 'INR', name: 'Indian Rupee', symbol: '₹' },
    { code: 'BRL', name: 'Brazilian Real', symbol: 'R$' }
  ];
  
  res.json({ currencies });
});

// Get exchange rates
router.get('/exchange-rates/:baseCurrency', (req, res) => {
  try {
    const baseCurrency = req.params.baseCurrency;
    const rates = {};
    
    // Mock exchange rates
    currencies.forEach(currency => {
      rates[currency] = baseCurrency === currency ? 1 : Math.random() * 2 + 0.5;
    });
    
    res.json({
      baseCurrency,
      rates,
      date: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching exchange rates' });
  }
});

// Convert currency
router.post('/convert', (req, res) => {
  try {
    const { amount, from, to } = req.body;
    
    // Mock conversion rate
    const rate = from === to ? 1 : Math.random() * 2 + 0.5;
    const convertedAmount = amount * rate;
    
    res.json({
      amount,
      from,
      to,
      rate,
      convertedAmount,
      date: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ message: 'Error converting currency' });
  }
});

// Get currencies
router.get('/currencies', (req, res) => {
  try {
    res.json(currencies);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching currencies' });
  }
});

module.exports = router;
