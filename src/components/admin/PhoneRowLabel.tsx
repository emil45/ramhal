'use client'

import { useRowLabel } from '@payloadcms/ui'

/** What a collapsed row of the contact numbers says, instead of "מספר 01". */
export function PhoneRowLabel() {
  const { data } = useRowLabel<{ number?: string }>()
  return <span dir="ltr">{data.number || 'מספר חדש'}</span>
}
