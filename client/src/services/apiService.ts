// API Service for country/currency data and exchange rates

export interface Country {
  name: string;
  currencies: string[];
  cca2: string; // Country code
  flag?: string;
}

export interface ExchangeRateResponse {
  rates: { [key: string]: number };
  base: string;
  date: string;
}

class ApiService {
  private static instance: ApiService;
  private cache: Map<string, any> = new Map();
  private cacheExpiry: Map<string, number> = new Map();

  static getInstance(): ApiService {
    if (!ApiService.instance) {
      ApiService.instance = new ApiService();
    }
    return ApiService.instance;
  }

  private isCacheValid(key: string): boolean {
    const expiry = this.cacheExpiry.get(key);
    return expiry ? Date.now() < expiry : false;
  }

  private setCache(key: string, data: any, ttlMs: number = 300000): void { // 5 minutes default TTL
    this.cache.set(key, data);
    this.cacheExpiry.set(key, Date.now() + ttlMs);
  }

  private getCache(key: string): any {
    return this.isCacheValid(key) ? this.cache.get(key) : null;
  }

  // Fetch countries with currencies
  async getCountries(): Promise<Country[]> {
    const cacheKey = 'countries';
    const cached = this.getCache(cacheKey);
    if (cached) {
      return cached;
    }

    try {
      const response = await fetch('https://restcountries.com/v3.1/all?fields=name,currencies,cca2');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const countries: Country[] = await response.json();
      
      // Add flag emojis
      const countriesWithFlags = countries.map(country => ({
        ...country,
        flag: this.getCountryFlag(country.cca2)
      }));

      this.setCache(cacheKey, countriesWithFlags, 3600000); // Cache for 1 hour
      return countriesWithFlags;
    } catch (error) {
      console.error('Error fetching countries:', error);
      // Return fallback data
      return this.getFallbackCountries();
    }
  }

  // Get exchange rates
  async getExchangeRates(baseCurrency: string = 'USD'): Promise<ExchangeRateResponse> {
    const cacheKey = `exchange-rates-${baseCurrency}`;
    const cached = this.getCache(cacheKey);
    if (cached) {
      return cached;
    }

    try {
      const response = await fetch(`https://api.exchangerate-api.com/v4/latest/${baseCurrency}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data: ExchangeRateResponse = await response.json();
      this.setCache(cacheKey, data, 300000); // Cache for 5 minutes
      return data;
    } catch (error) {
      console.error('Error fetching exchange rates:', error);
      // Return fallback data
      return this.getFallbackExchangeRates(baseCurrency);
    }
  }

  // Convert currency
  async convertCurrency(amount: number, from: string, to: string): Promise<number> {
    if (from === to) return amount;

    try {
      const rates = await this.getExchangeRates(from);
      const toRate = rates.rates[to];
      if (toRate === undefined) {
        throw new Error(`Exchange rate for ${to} not found`);
      }
      return amount * toRate;
    } catch (error) {
      console.error('Error converting currency:', error);
      // Return fallback conversion
      return this.getFallbackConversion(amount, from, to);
    }
  }

  // Get country flag emoji
  private getCountryFlag(countryCode: string): string {
    const flags: { [key: string]: string } = {
      'US': '🇺🇸',
      'GB': '🇬🇧',
      'DE': '🇩🇪',
      'FR': '🇫🇷',
      'IT': '🇮🇹',
      'ES': '🇪🇸',
      'JP': '🇯🇵',
      'CA': '🇨🇦',
      'AU': '🇦🇺',
      'CH': '🇨🇭',
      'CN': '🇨🇳',
      'IN': '🇮🇳',
      'BR': '🇧🇷',
      'MX': '🇲🇽',
      'KR': '🇰🇷',
      'RU': '🇷🇺',
      'ZA': '🇿🇦',
      'NL': '🇳🇱',
      'BE': '🇧🇪',
      'AT': '🇦🇹',
      'SE': '🇸🇪',
      'NO': '🇳🇴',
      'DK': '🇩🇰',
      'FI': '🇫🇮',
      'PL': '🇵🇱',
      'CZ': '🇨🇿',
      'HU': '🇭🇺',
      'GR': '🇬🇷',
      'PT': '🇵🇹',
      'IE': '🇮🇪',
      'TR': '🇹🇷',
      'IL': '🇮🇱',
      'SA': '🇸🇦',
      'AE': '🇦🇪',
      'TH': '🇹🇭',
      'SG': '🇸🇬',
      'MY': '🇲🇾',
      'PH': '🇵🇭',
      'ID': '🇮🇩',
      'VN': '🇻🇳',
      'NZ': '🇳🇿',
      'AR': '🇦🇷',
      'CL': '🇨🇱',
      'CO': '🇨🇴',
      'PE': '🇵🇪',
      'EG': '🇪🇬',
      'NG': '🇳🇬',
      'KE': '🇰🇪',
      'GH': '🇬🇭'
    };
    return flags[countryCode] || '🏳️';
  }

  // Fallback countries data
  private getFallbackCountries(): Country[] {
    return [
      { name: 'United States', currencies: ['USD'], cca2: 'US', flag: '🇺🇸' },
      { name: 'United Kingdom', currencies: ['GBP'], cca2: 'GB', flag: '🇬🇧' },
      { name: 'Germany', currencies: ['EUR'], cca2: 'DE', flag: '🇩🇪' },
      { name: 'France', currencies: ['EUR'], cca2: 'FR', flag: '🇫🇷' },
      { name: 'Japan', currencies: ['JPY'], cca2: 'JP', flag: '🇯🇵' },
      { name: 'Canada', currencies: ['CAD'], cca2: 'CA', flag: '🇨🇦' },
      { name: 'Australia', currencies: ['AUD'], cca2: 'AU', flag: '🇦🇺' },
      { name: 'Switzerland', currencies: ['CHF'], cca2: 'CH', flag: '🇨🇭' },
      { name: 'China', currencies: ['CNY'], cca2: 'CN', flag: '🇨🇳' },
      { name: 'India', currencies: ['INR'], cca2: 'IN', flag: '🇮🇳' },
      { name: 'Brazil', currencies: ['BRL'], cca2: 'BR', flag: '🇧🇷' },
      { name: 'Mexico', currencies: ['MXN'], cca2: 'MX', flag: '🇲🇽' },
      { name: 'South Korea', currencies: ['KRW'], cca2: 'KR', flag: '🇰🇷' },
      { name: 'Russia', currencies: ['RUB'], cca2: 'RU', flag: '🇷🇺' },
      { name: 'South Africa', currencies: ['ZAR'], cca2: 'ZA', flag: '🇿🇦' },
      { name: 'Netherlands', currencies: ['EUR'], cca2: 'NL', flag: '🇳🇱' },
      { name: 'Belgium', currencies: ['EUR'], cca2: 'BE', flag: '🇧🇪' },
      { name: 'Austria', currencies: ['EUR'], cca2: 'AT', flag: '🇦🇹' },
      { name: 'Sweden', currencies: ['SEK'], cca2: 'SE', flag: '🇸🇪' },
      { name: 'Norway', currencies: ['NOK'], cca2: 'NO', flag: '🇳🇴' },
      { name: 'Denmark', currencies: ['DKK'], cca2: 'DK', flag: '🇩🇰' },
      { name: 'Finland', currencies: ['EUR'], cca2: 'FI', flag: '🇫🇮' },
      { name: 'Poland', currencies: ['PLN'], cca2: 'PL', flag: '🇵🇱' },
      { name: 'Turkey', currencies: ['TRY'], cca2: 'TR', flag: '🇹🇷' },
      { name: 'Israel', currencies: ['ILS'], cca2: 'IL', flag: '🇮🇱' },
      { name: 'Saudi Arabia', currencies: ['SAR'], cca2: 'SA', flag: '🇸🇦' },
      { name: 'United Arab Emirates', currencies: ['AED'], cca2: 'AE', flag: '🇦🇪' },
      { name: 'Thailand', currencies: ['THB'], cca2: 'TH', flag: '🇹🇭' },
      { name: 'Singapore', currencies: ['SGD'], cca2: 'SG', flag: '🇸🇬' },
      { name: 'Malaysia', currencies: ['MYR'], cca2: 'MY', flag: '🇲🇾' },
      { name: 'Philippines', currencies: ['PHP'], cca2: 'PH', flag: '🇵🇭' },
      { name: 'Indonesia', currencies: ['IDR'], cca2: 'ID', flag: '🇮🇩' },
      { name: 'Vietnam', currencies: ['VND'], cca2: 'VN', flag: '🇻🇳' },
      { name: 'New Zealand', currencies: ['NZD'], cca2: 'NZ', flag: '🇳🇿' },
      { name: 'Argentina', currencies: ['ARS'], cca2: 'AR', flag: '🇦🇷' },
      { name: 'Chile', currencies: ['CLP'], cca2: 'CL', flag: '🇨🇱' },
      { name: 'Colombia', currencies: ['COP'], cca2: 'CO', flag: '🇨🇴' },
      { name: 'Peru', currencies: ['PEN'], cca2: 'PE', flag: '🇵🇪' },
      { name: 'Egypt', currencies: ['EGP'], cca2: 'EG', flag: '🇪🇬' },
      { name: 'Nigeria', currencies: ['NGN'], cca2: 'NG', flag: '🇳🇬' },
      { name: 'Kenya', currencies: ['KES'], cca2: 'KE', flag: '🇰🇪' },
      { name: 'Ghana', currencies: ['GHS'], cca2: 'GH', flag: '🇬🇭' }
    ];
  }

  // Fallback exchange rates
  private getFallbackExchangeRates(baseCurrency: string): ExchangeRateResponse {
    const fallbackRates: { [key: string]: { [key: string]: number } } = {
      USD: {
        EUR: 0.85,
        GBP: 0.73,
        JPY: 110.5,
        CAD: 1.25,
        AUD: 1.35,
        CHF: 0.92,
        CNY: 6.45,
        INR: 74.5,
        BRL: 5.2,
        MXN: 18.5,
        KRW: 1200,
        RUB: 75,
        ZAR: 15.5,
        SEK: 8.5,
        NOK: 8.8,
        DKK: 6.8,
        PLN: 4.2,
        TRY: 8.5,
        ILS: 3.6,
        SAR: 3.75,
        AED: 3.67,
        THB: 32.5,
        SGD: 1.35,
        MYR: 4.5,
        PHP: 50,
        IDR: 15000,
        VND: 23000,
        NZD: 1.5,
        ARS: 100,
        CLP: 800,
        COP: 3800,
        PEN: 3.8,
        EGP: 15.5,
        NGN: 410,
        KES: 115,
        GHS: 12
      },
      EUR: {
        USD: 1.18,
        GBP: 0.86,
        JPY: 130,
        CAD: 1.47,
        AUD: 1.59,
        CHF: 1.08,
        CNY: 7.59,
        INR: 87.65,
        BRL: 6.12
      },
      GBP: {
        USD: 1.37,
        EUR: 1.16,
        JPY: 151.37,
        CAD: 1.71,
        AUD: 1.85,
        CHF: 1.26,
        CNY: 8.84,
        INR: 102.05,
        BRL: 7.12
      }
    };

    return {
      rates: fallbackRates[baseCurrency] || fallbackRates.USD,
      base: baseCurrency,
      date: new Date().toISOString().split('T')[0]
    };
  }

  // Fallback currency conversion
  private getFallbackConversion(amount: number, from: string, to: string): number {
    const rates = this.getFallbackExchangeRates(from);
    const toRate = rates.rates[to];
    return toRate ? amount * toRate : amount;
  }

  // Format currency with symbol
  formatCurrency(amount: number, currency: string): string {
    const symbols: { [key: string]: string } = {
      USD: '$',
      EUR: '€',
      GBP: '£',
      JPY: '¥',
      CAD: 'C$',
      AUD: 'A$',
      CHF: 'CHF',
      CNY: '¥',
      INR: '₹',
      BRL: 'R$',
      MXN: '$',
      KRW: '₩',
      RUB: '₽',
      ZAR: 'R',
      SEK: 'kr',
      NOK: 'kr',
      DKK: 'kr',
      PLN: 'zł',
      TRY: '₺',
      ILS: '₪',
      SAR: '﷼',
      AED: 'د.إ',
      THB: '฿',
      SGD: 'S$',
      MYR: 'RM',
      PHP: '₱',
      IDR: 'Rp',
      VND: '₫',
      NZD: 'NZ$',
      ARS: '$',
      CLP: '$',
      COP: '$',
      PEN: 'S/',
      EGP: 'E£',
      NGN: '₦',
      KES: 'KSh',
      GHS: 'GH₵'
    };

    // Format based on currency
    switch (currency) {
      case 'JPY':
      case 'KRW':
      case 'VND':
        return `${symbols[currency] || ''}${amount.toFixed(0)}`;
      default:
        return `${symbols[currency] || ''}${amount.toFixed(2)}`;
    }
  }

  // Get currency by country code
  async getCurrencyByCountry(countryCode: string): Promise<string> {
    const cacheKey = `currency-${countryCode}`;
    const cached = this.getCache(cacheKey);
    if (cached) {
      return cached;
    }

    try {
      const countries = await this.getCountries();
      const country = countries.find(c => c.cca2 === countryCode);
      const currency = country?.currencies[0] || 'USD';
      
      this.setCache(cacheKey, currency, 3600000); // Cache for 1 hour
      return currency;
    } catch (error) {
      console.error('Error getting currency by country:', error);
      return 'USD';
    }
  }

  // Scan receipt using OCR
  async scanReceipt(formData: FormData): Promise<any> {
    try {
      const response = await fetch('/api/expenses/scan-receipt', {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error scanning receipt:', error);
      // Return mock OCR data for demo purposes
      return {
        data: {
          ocrData: {
            extracted: {
              merchant: 'Sample Merchant',
              amount: 25.50,
              date: new Date().toISOString().split('T')[0],
              category: 'meals'
            }
          }
        }
      };
    }
  }
}

export default ApiService.getInstance();
