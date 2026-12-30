import { CURRENCIES } from '../shop/currency.ts'
import { formatPrice } from '../shop/price.ts'
import { isRecord, readRecords, readText } from './readDocument.ts'

const SEPARATOR = ' · '

/** What a collapsed shipping zone shows: its name, and what is special about it. */
export function shippingZoneRowLabel(row: unknown): string {
  const zone = isRecord(row) ? row : {}
  const freeAboveUnits = typeof zone.freeAboveUnits === 'number' ? zone.freeAboveUnits : null
  return [
    readText(zone.name) || 'אזור חדש',
    freeAboveUnits !== null && `חינם מ־${freeAboveUnits} יחידות`,
    zone.allowPickup === true && 'איסוף עצמי',
    zone.isDefault === true && 'ברירת מחדל',
  ]
    .filter(Boolean)
    .join(SEPARATOR)
}

/** What a collapsed price step shows: from how many shipping units it applies, and its price in each currency. */
export function shippingTierRowLabel(row: unknown): string {
  const tier = isRecord(row) ? row : {}
  if (typeof tier.minUnits !== 'number') return 'מדרגה חדשה'
  const prices = readRecords(tier.amounts).flatMap(({ currency, amount }) => {
    const known = CURRENCIES.find((option) => option === currency)
    return known && typeof amount === 'number' ? [formatPrice(amount, known, 'he')] : []
  })
  const from = tier.minUnits <= 1 ? 'מהיחידה הראשונה' : `מ־${tier.minUnits} יחידות`
  return [from, ...prices].join(SEPARATOR)
}
