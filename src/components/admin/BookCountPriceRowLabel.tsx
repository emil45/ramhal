'use client'

import { useRowLabel } from '@payloadcms/ui'

import { bookCountPriceRowLabel } from '../../lib/admin/shippingRowLabel.ts'

/** What a collapsed price says, instead of "מחיר 01": up to how many books, and the price. */
export function BookCountPriceRowLabel() {
  const { data } = useRowLabel<unknown>()
  return <span>{bookCountPriceRowLabel(data)}</span>
}
