import { PaymentProviderMark } from './PaymentProviderMark.tsx'
import { summariseOrder } from '../../lib/admin/orderSummary.ts'

import type { DefaultCellComponentProps } from 'payload'

/** What the order came to and, once it is paid, through whom. */
export function OrderTotalCell({ rowData }: Pick<DefaultCellComponentProps, 'rowData'>) {
  const { total, paymentStatus, paymentProvider } = summariseOrder(rowData)
  return (
    <span className="order-total">
      {total}
      {paymentStatus === 'paid' && <PaymentProviderMark provider={paymentProvider} />}
    </span>
  )
}
