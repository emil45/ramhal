import { validateMoneyAmount } from './validateMoneyAmount.ts'

import type { NumberFieldValidation } from 'payload'

const NOT_HIGHER_MESSAGE = 'המחיר לפני המבצע חייב להיות גבוה מהמחיר בפועל. השאירו ריק אם אין מבצע.'

/** Whether a "before" price would actually show a sale beside `price`. */
export function isHigherThanSellingPrice(priceBeforeSale: number | null | undefined, price: unknown): boolean {
  if (typeof priceBeforeSale !== 'number') return true
  return typeof price !== 'number' || priceBeforeSale > price
}

/**
 * The optional "before" price beside a book's price. Left empty there is no
 * sale; filled in it must be a valid money amount above the price the book
 * sells at, or the storefront would cross out a lower number.
 */
export const validatePriceBeforeSale: NumberFieldValidation = (value, options) => {
  const moneyResult = validateMoneyAmount(value, options)
  if (moneyResult !== true) return moneyResult
  const siblingPrice: unknown = options.siblingData && 'price' in options.siblingData ? options.siblingData.price : undefined
  return isHigherThanSellingPrice(Array.isArray(value) ? undefined : value, siblingPrice) ? true : NOT_HIGHER_MESSAGE
}
