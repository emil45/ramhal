import 'server-only'

import { ORDERS_LIST_PATH } from '@/lib/admin/ordersToSend'
import { runsOnCloudflareWorkers, sendEmailAfterAnswering } from '@/lib/platform/cloudflareWorkers'
import { readServerUrl } from '@/lib/platform/serverUrl'
import { newOrderEmail } from '@/lib/shop/newOrderEmail'

import type { Payload } from 'payload'
import type { Order } from '@/payload-types'

// A subdomain only the site sends from, so its mail settings never touch those of the institute's own mailboxes.
const SENDER = { email: 'orders@orders.ramhal.com', name: 'אתר מכון רמח״ל' }

/**
 * Emails the institute that an order was paid, at the contact address in
 * ׳הגדרות האתר׳. Never throws: the payment is already recorded, and an error
 * here would tell the customer and the payment company that it was not.
 */
export async function announceNewOrder(payload: Payload, order: Order): Promise<void> {
  // Only the deployed site can send email; an order placed locally or by a test is nobody's news.
  if (!runsOnCloudflareWorkers()) return

  try {
    const { contact } = await payload.findGlobal({ slug: 'siteSettings', depth: 0 })
    if (!contact?.email) {
      console.error(`No email was sent about order ${order.id}: the site settings hold no contact address.`)
      return
    }
    const orderAddress = `${readServerUrl()}${ORDERS_LIST_PATH}/${order.id}`
    sendEmailAfterAnswering({ from: SENDER, to: contact.email, ...newOrderEmail(order, orderAddress) })
  } catch (error) {
    console.error(`No email was sent about order ${order.id}.`, error)
  }
}
