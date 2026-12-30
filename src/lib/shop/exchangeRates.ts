import type { Currency } from '@/lib/shop/currency'

type ForeignCurrency = Exclude<Currency, 'ILS'>

/** How many shekels one unit of each foreign currency is worth. */
export type ExchangeRates = Record<ForeignCurrency, number>

// Division can leave 25.000000000000004 where the answer is exactly 25;
// without this allowance rounding up would then add a whole dollar.
const FLOAT_NOISE = 1e-9

/**
 * A shekel amount in the customer's currency. Shekels are returned as they
 * are. Dollars and euros are rounded up to a whole unit: a whole price reads
 * like a price rather than a conversion, stays the same through small
 * movements of the rate, and never brings in less than the shekel amount.
 */
export function convertFromShekels(shekels: number, currency: Currency, rates: ExchangeRates): number {
  if (currency === 'ILS') return shekels
  return Math.max(0, Math.ceil(shekels / rates[currency] - FLOAT_NOISE))
}

/** The rate an amount in this currency was converted at; null for shekels, which are never converted. */
export function rateUsedFor(currency: Currency, rates: ExchangeRates): number | null {
  return currency === 'ILS' ? null : rates[currency]
}
