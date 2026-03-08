export interface CurrencyInfo {
  code: string
  name: string
  symbol: string
  locale: string
  flag: string
}

export const SUPPORTED_CURRENCIES: CurrencyInfo[] = [
  { code: 'USD', name: 'US Dollar',          symbol: '$',  locale: 'en-US', flag: '🇺🇸' },
  { code: 'EUR', name: 'Euro',               symbol: '€',  locale: 'de-DE', flag: '🇪🇺' },
  { code: 'GBP', name: 'British Pound',      symbol: '£',  locale: 'en-GB', flag: '🇬🇧' },
  { code: 'INR', name: 'Indian Rupee',       symbol: '₹',  locale: 'en-IN', flag: '🇮🇳' },
  { code: 'JPY', name: 'Japanese Yen',       symbol: '¥',  locale: 'ja-JP', flag: '🇯🇵' },
  { code: 'CAD', name: 'Canadian Dollar',    symbol: 'C$', locale: 'en-CA', flag: '🇨🇦' },
  { code: 'AUD', name: 'Australian Dollar',  symbol: 'A$', locale: 'en-AU', flag: '🇦🇺' },
  { code: 'CHF', name: 'Swiss Franc',        symbol: 'Fr', locale: 'de-CH', flag: '🇨🇭' },
  { code: 'SGD', name: 'Singapore Dollar',   symbol: 'S$', locale: 'en-SG', flag: '🇸🇬' },
  { code: 'HKD', name: 'Hong Kong Dollar',   symbol: 'HK$',locale: 'zh-HK', flag: '🇭🇰' },
  { code: 'CNY', name: 'Chinese Yuan',       symbol: '¥',  locale: 'zh-CN', flag: '🇨🇳' },
  { code: 'BRL', name: 'Brazilian Real',     symbol: 'R$', locale: 'pt-BR', flag: '🇧🇷' },
]

export const DEFAULT_CURRENCY = 'USD'

export function getCurrencyInfo(code: string): CurrencyInfo {
  return SUPPORTED_CURRENCIES.find((c) => c.code === code) ?? SUPPORTED_CURRENCIES[0]
}
