'use client'

import { useRowLabel } from '@payloadcms/ui'

import { shippingTierRowLabel } from '../../lib/admin/shippingRowLabel.ts'

/** What a collapsed price step says, instead of "מדרגה 01": from how many units, and the price. */
export function ShippingTierRowLabel() {
  const { data } = useRowLabel<unknown>()
  return <span>{shippingTierRowLabel(data)}</span>
}
