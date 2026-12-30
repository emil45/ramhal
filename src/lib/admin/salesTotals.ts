import { CURRENCIES } from '../shop/currency.ts'
import { formatPrice, roundMoney } from '../shop/price.ts'

import type { Currency } from '../shop/currency.ts'

/** What was sold, one amount per currency: currencies are never added together. */
export function salesTotals(orders: { total: number; currency: Currency }[]): string[] {
  return CURRENCIES.flatMap((currency) => {
    const total = roundMoney(orders.filter((order) => order.currency === currency).reduce((sum, order) => sum + order.total, 0))
    return total > 0 ? [formatPrice(total, currency, 'he')] : []
  })
}
