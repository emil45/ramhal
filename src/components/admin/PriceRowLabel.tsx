'use client'

import { useRowLabel } from '@payloadcms/ui'

import { CURRENCIES } from '../../lib/shop/currency.ts'
import { formatPrice } from '../../lib/shop/price.ts'

type PriceRow = { currency?: string; amount?: number | null }

/** What a price row says, instead of "מחיר 01": the price itself, as the shop shows it. */
export function PriceRowLabel() {
  const { data } = useRowLabel<PriceRow>()
  const currency = CURRENCIES.find((option) => option === data.currency)
  if (!currency || typeof data.amount !== 'number') return <span>מחיר חדש</span>
  return <span dir="ltr">{formatPrice(data.amount, currency, 'he')}</span>
}
