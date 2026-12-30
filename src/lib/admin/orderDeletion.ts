import type { Order } from '../../payload-types.ts'

type OrderForDeletion = Pick<Order, 'id' | 'paymentStatus'>

/** A paid order is a record of money received, so it stays. The access rule of the Orders collection enforces the same. */
export function splitByDeletability(orders: OrderForDeletion[]): { deletable: number[]; paid: number[] } {
  return {
    deletable: orders.filter((order) => order.paymentStatus !== 'paid').map((order) => order.id),
    paid: orders.filter((order) => order.paymentStatus === 'paid').map((order) => order.id),
  }
}

/** "הזמנה 1003" / "הזמנות 1003, 1004" */
export function nameOrders(orderIds: number[]): string {
  return `${orderIds.length === 1 ? 'הזמנה' : 'הזמנות'} ${orderIds.join(', ')}`
}

/** Why the paid orders among the chosen ones stay, or null when none was paid. */
export function explainPaidOrders(paidIds: number[]): string | null {
  if (paidIds.length === 0) return null
  return paidIds.length === 1
    ? `${nameOrders(paidIds)} שולמה ולכן אי אפשר למחוק אותה. הזמנה ששולמה נשמרת כתיעוד של התשלום.`
    : `${nameOrders(paidIds)} שולמו ולכן אי אפשר למחוק אותן. הזמנה ששולמה נשמרת כתיעוד של התשלום.`
}

/** What the editor confirms, or null when nothing can be deleted. */
export function describeDeletion(deletableIds: number[]): string | null {
  if (deletableIds.length === 0) return null
  return deletableIds.length === 1
    ? `${nameOrders(deletableIds)} לא שולמה ותימחק לתמיד.`
    : `${nameOrders(deletableIds)} לא שולמו ויימחקו לתמיד.`
}

export function describeDeleted(deletedIds: number[]): string {
  return `${nameOrders(deletedIds)} ${deletedIds.length === 1 ? 'נמחקה' : 'נמחקו'}.`
}

export function describeNotDeleted(orderIds: number[]): string {
  return `${nameOrders(orderIds)} ${orderIds.length === 1 ? 'לא נמחקה' : 'לא נמחקו'}. נסו שוב.`
}
