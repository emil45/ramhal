import { OrderStepButtons } from './OrderStepButtons.tsx'
import { summariseOrder } from '../../lib/admin/orderSummary.ts'

import type { DefaultCellComponentProps } from 'payload'

/** The orders list's last column: the one step that comes next. The order's own page offers the shortcuts as well. */
export function OrderNextStepCell({ rowData }: Pick<DefaultCellComponentProps, 'rowData'>) {
  const { orderNumber, fulfilmentStatus, nextSteps } = summariseOrder(rowData)
  if (orderNumber === null || fulfilmentStatus === null || nextSteps.length === 0) return null
  return <OrderStepButtons orderId={orderNumber} status={fulfilmentStatus} steps={nextSteps.slice(0, 1)} />
}
