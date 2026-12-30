'use client'

import { useRowLabel } from '@payloadcms/ui'

import { shippingZoneRowLabel } from '../../lib/admin/shippingRowLabel.ts'

/** What a collapsed shipping zone says, instead of "אזור 01". */
export function ShippingZoneRowLabel() {
  const { data } = useRowLabel<unknown>()
  return <span>{shippingZoneRowLabel(data)}</span>
}
