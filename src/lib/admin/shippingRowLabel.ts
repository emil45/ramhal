import { formatPrice } from '../shop/price.ts'
import { describeBookCount } from './orderSummary.ts'
import { isRecord, readText } from './readDocument.ts'

/** What a collapsed shipping zone shows: its name. */
export function shippingZoneRowLabel(row: unknown): string {
  return (isRecord(row) && readText(row.name)) || 'אזור חדש'
}

/** What a collapsed price shows: up to how many books it applies, and the price. */
export function bookCountPriceRowLabel(row: unknown): string {
  const { upToBooks, price } = isRecord(row) ? row : {}
  if (typeof upToBooks !== 'number') return 'מחיר חדש'
  return [`עד ${describeBookCount(upToBooks)}`, typeof price === 'number' && formatPrice(price, 'ILS', 'he')].filter(Boolean).join(' · ')
}
