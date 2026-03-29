const express = require('express');
const axios = require('axios');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Get all countries with currencies
router.get('/', async (req, res) => {
  try {
    const response = await axios.get('https://restcountries.com/v3.1/all?fields=name,currencies');
    
    const countries = response.data.map(country => ({
      name: country.name.common,
      officialName: country.name.official,
      currencies: country.currencies ? Object.keys(country.currencies) : []
    })).sort((a, b) => a.name.localeCompare(b.name));

    res.json({ countries });
  } catch (error) {
    console.error('Error fetching countries:', error);
    res.status(500).json({ message: 'Failed to fetch country data' });
  }
});

// Get currency conversion rates
router.get('/exchange-rates/:baseCurrency', async (req, res) => {
  try {
    const { baseCurrency } = req.params;
    
    const response = await axios.get(`https://api.exchangerate-api.com/v4/latest/${baseCurrency}`);
    
    res.json({
      base: response.data.base,
      rates: response.data.rates,
      date: response.data.date
    });
  } catch (error) {
    console.error('Error fetching exchange rates:', error);
    res.status(500).json({ message: 'Failed to fetch exchange rates' });
  }
});

// Convert currency
router.post('/convert', async (req, res) => {
  try {
    const { amount, fromCurrency, toCurrency } = req.body;
    
    if (!amount || !fromCurrency || !toCurrency) {
      return res.status(400).json({ 
        message: 'Amount, fromCurrency, and toCurrency are required' 
      });
    }

    if (fromCurrency === toCurrency) {
      return res.json({
        amount: parseFloat(amount),
        fromCurrency,
        toCurrency,
        convertedAmount: parseFloat(amount),
        rate: 1
      });
    }

    const response = await axios.get(`https://api.exchangerate-api.com/v4/latest/${fromCurrency}`);
    const rate = response.data.rates[toCurrency];
    
    if (!rate) {
      return res.status(400).json({ 
        message: `Exchange rate not available for ${toCurrency}` 
      });
    }

    const convertedAmount = parseFloat(amount) * rate;

    res.json({
      amount: parseFloat(amount),
      fromCurrency,
      toCurrency,
      convertedAmount: Math.round(convertedAmount * 100) / 100,
      rate: rate,
      date: response.data.date
    });
  } catch (error) {
    console.error('Error converting currency:', error);
    res.status(500).json({ message: 'Failed to convert currency' });
  }
});

// Get supported currencies
router.get('/currencies', async (req, res) => {
  try {
    const response = await axios.get('https://restcountries.com/v3.1/all?fields=currencies');
    
    const currencySet = new Set();
    
    response.data.forEach(country => {
      if (country.currencies) {
        Object.keys(country.currencies).forEach(currency => {
          currencySet.add(currency);
        });
      }
    });

    const currencies = Array.from(currencySet).sort();
    
    res.json({ currencies });
  } catch (error) {
    console.error('Error fetching currencies:', error);
    res.status(500).json({ message: 'Failed to fetch currency data' });
  }
});

module.exports = router;
