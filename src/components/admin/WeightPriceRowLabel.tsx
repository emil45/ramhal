'use client'

import { useRowLabel } from '@payloadcms/ui'

import { weightPriceRowLabel } from '../../lib/admin/shippingRowLabel.ts'

/** What a collapsed weight price says, instead of "מחיר 01": up to what weight, and the price. */
export function WeightPriceRowLabel() {
  const { data } = useRowLabel<unknown>()
  return <span>{weightPriceRowLabel(data)}</span>
}
