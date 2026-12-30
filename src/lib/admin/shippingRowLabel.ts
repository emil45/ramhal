import { formatPrice } from '../shop/price.ts'
import { isRecord, readText } from './readDocument.ts'

const SEPARATOR = ' · '

/** What a collapsed shipping zone shows: its name, and what is special about it. */
export function shippingZoneRowLabel(row: unknown): string {
  const zone = isRecord(row) ? row : {}
  const freeAboveUnits = typeof zone.freeAboveUnits === 'number' ? zone.freeAboveUnits : null
  return [
    readText(zone.name) || 'אזור חדש',
    freeAboveUnits !== null && `חינם מ־${freeAboveUnits} ספרים`,
    zone.allowPickup === true && 'איסוף עצמי',
    zone.isDefault === true && 'ברירת מחדל',
  ]
    .filter(Boolean)
    .join(SEPARATOR)
}

/** What a collapsed weight price shows: up to what weight it applies, and the price. */
export function weightPriceRowLabel(row: unknown): string {
  const { upToGrams, price } = isRecord(row) ? row : {}
  if (typeof upToGrams !== 'number') return 'מחיר חדש'
  return [`עד ${upToGrams} גרם`, typeof price === 'number' && formatPrice(price, 'ILS', 'he')].filter(Boolean).join(SEPARATOR)
}
