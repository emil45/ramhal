import { AdminBadge } from './AdminBadge.tsx'
import { PAYMENT_STATUS_LABELS } from '../../lib/shop/orderStatus.ts'

import type { DefaultCellComponentProps } from 'payload'
import type { BadgeTone } from './AdminBadge.tsx'
import type { PaymentStatus } from '../../lib/shop/orderStatus.ts'

// A pending payment is a checkout the customer has not finished, not a task:
// the attention colour is kept for a paid order waiting to be packed.
export const PAYMENT_STATUS_TONES: Record<PaymentStatus, BadgeTone> = {
  pending: 'neutral',
  paid: 'positive',
  failed: 'negative',
  cancelled: 'neutral',
}

/** "שולם" / "ממתין לתשלום" / ... instead of the raw select value. */
export function PaymentStatusBadge({ cellData }: DefaultCellComponentProps) {
  const status = cellData as PaymentStatus | undefined
  if (!status || !(status in PAYMENT_STATUS_TONES)) return null
  return <AdminBadge tone={PAYMENT_STATUS_TONES[status]}>{PAYMENT_STATUS_LABELS[status]}</AdminBadge>
}
