import { isRecord } from './readDocument.ts'

import type { ExchangeRates } from '../shop/exchangeRates.ts'

/** Reads the exchange-rate settings as the API answers them; null when either rate is missing. */
export function readExchangeRates(settings: unknown): ExchangeRates | null {
  if (!isRecord(settings)) return null
  const { usd, eur } = settings
  return typeof usd === 'number' && typeof eur === 'number' ? { USD: usd, EUR: eur } : null
}
