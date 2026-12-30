import type { Order } from '../../payload-types.ts'

/**
 * The chosen orders as they stand now, or null when they could not be read. Asked
 * again rather than taken from the list on screen, where an order may have been
 * paid since the page was opened.
 */
export async function fetchOrdersForDeletion(orderIds: number[]): Promise<Pick<Order, 'id' | 'paymentStatus'>[] | null> {
  const query = new URLSearchParams({
    'where[id][in]': orderIds.join(','),
    'select[paymentStatus]': 'true',
    depth: '0',
    limit: '0',
  })
  const response = await fetch(`/api/orders?${query}`, { credentials: 'include' })
  if (!response.ok) return null
  const { docs }: { docs: Pick<Order, 'id' | 'paymentStatus'>[] } = await response.json()
  return docs
}

/** Resolves to whether the order was deleted; the server refuses a paid one. */
export async function deleteOrder(orderId: number): Promise<boolean> {
  const response = await fetch(`/api/orders/${orderId}?depth=0`, { method: 'DELETE', credentials: 'include' })
  return response.ok
}
