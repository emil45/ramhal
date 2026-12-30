'use client'

import { useFormFields } from '@payloadcms/ui'
import Link from 'next/link'

import { useExchangeRates } from './useExchangeRates.ts'
import { bookPrices } from '../../lib/shop/bookPrices.ts'
import { formatPrice } from '../../lib/shop/price.ts'

/**
 * What the price being typed will read as on each language's site. It is
 * worked out by the same function the shop uses, so it cannot differ from what
 * a customer sees after saving.
 */
export function PricePreview() {
  const price = useFormFields(([fields]) => fields.price?.value)
  const rates = useExchangeRates()

  if (!rates || typeof price !== 'number') return null

  return (
    <p className="price-preview">
      המחיר באתר:{' '}
      {bookPrices({ price }, rates).map(({ currency, amount }) => (
        <span key={currency} dir="ltr" className="price-preview__amount">
          {formatPrice(amount, currency, 'he')}
        </span>
      ))}
      <Link href="/admin/globals/exchangeRates">שערי המטבע</Link>
    </p>
  )
}
