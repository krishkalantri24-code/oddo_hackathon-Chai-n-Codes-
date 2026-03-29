// Currency conversion rates (mock data - in real app, these would come from an API)
export const CURRENCY_RATES = {
  USD: 1.0,
  EUR: 0.85,
  GBP: 0.73,
  JPY: 110.5,
  CAD: 1.25,
  AUD: 1.35,
  CHF: 0.92,
  CNY: 6.45,
  INR: 74.5,
  BRL: 5.2
};

export const CURRENCY_SYMBOLS = {
  USD: '$',
  EUR: '€',
  GBP: '£',
  JPY: '¥',
  CAD: 'C$',
  AUD: 'A$',
  CHF: 'CHF',
  CNY: '¥',
  INR: '₹',
  BRL: 'R$'
};

export const COUNTRIES = [
  { code: 'US', name: 'United States', currency: 'USD', flag: '🇺🇸' },
  { code: 'GB', name: 'United Kingdom', currency: 'GBP', flag: '🇬🇧' },
  { code: 'DE', name: 'Germany', currency: 'EUR', flag: '🇩🇪' },
  { code: 'FR', name: 'France', currency: 'EUR', flag: '🇫🇷' },
  { code: 'JP', name: 'Japan', currency: 'JPY', flag: '🇯🇵' },
  { code: 'CA', name: 'Canada', currency: 'CAD', flag: '🇨🇦' },
  { code: 'AU', name: 'Australia', currency: 'AUD', flag: '🇦🇺' },
  { code: 'CH', name: 'Switzerland', currency: 'CHF', flag: '🇨🇭' },
  { code: 'CN', name: 'China', currency: 'CNY', flag: '🇨🇳' },
  { code: 'IN', name: 'India', currency: 'INR', flag: '🇮🇳' },
  { code: 'BR', name: 'Brazil', currency: 'BRL', flag: '🇧🇷' }
];

export const formatCurrency = (amount: number, currency: string = 'INR'): string => {
  const symbol = CURRENCY_SYMBOLS[currency as keyof typeof CURRENCY_SYMBOLS] || '$';
  const rate = CURRENCY_RATES[currency as keyof typeof CURRENCY_RATES] || 1;
  const convertedAmount = amount * rate;
  
  // Format based on currency
  switch (currency) {
    case 'JPY':
    case 'CNY':
      return `${symbol}${convertedAmount.toFixed(0)}`;
    default:
      return `${symbol}${convertedAmount.toFixed(2)}`;
  }
};

export const convertCurrency = (amount: number, fromCurrency: string, toCurrency: string): number => {
  const fromRate = CURRENCY_RATES[fromCurrency as keyof typeof CURRENCY_RATES] || 1;
  const toRate = CURRENCY_RATES[toCurrency as keyof typeof CURRENCY_RATES] || 1;
  return (amount / fromRate) * toRate;
};

export const getCurrencyByCountry = (countryCode: string): string => {
  const country = COUNTRIES.find(c => c.code === countryCode);
  return country?.currency || 'USD';
};
