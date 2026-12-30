import { AdminBadge } from './AdminBadge.tsx'
import { FULFILMENT_STATUS_TONES } from './FulfilmentStatusBadge.tsx'
import { PAYMENT_STATUS_TONES } from './PaymentStatusBadge.tsx'
import { orderStage, orderStageLabel } from '../../lib/admin/orderListRow.ts'

import type { DefaultCellComponentProps } from 'payload'

/** One badge for where the order stands — see orderStage. Reads the whole row for its colour. */
export function OrderStageBadge({ rowData }: Pick<DefaultCellComponentProps, 'rowData'>) {
  const stage = orderStage(rowData)
  if (!stage) return null
  const tone = stage.kind === 'payment' ? PAYMENT_STATUS_TONES[stage.status] : FULFILMENT_STATUS_TONES[stage.status]
  return <AdminBadge tone={tone}>{orderStageLabel(stage)}</AdminBadge>
}
