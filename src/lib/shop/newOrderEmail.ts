import { describeOrderContents } from '@/lib/admin/orderListRow'
import { summariseOrder } from '@/lib/admin/orderSummary'

export type EmailText = { subject: string; text: string; html: string }

// The customer typed some of these words, and an email program reads them as a page.
function escapeHtml(value: string): string {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
}

/**
 * The email that tells the institute an order was paid. The subject alone says
 * who ordered and for how much, because that is what a phone shows. The
 * customer's address and phone stay in the admin, behind the link.
 */
export function newOrderEmail(order: unknown, orderAddress: string): EmailText {
  const summary = summariseOrder(order)
  const customer = summary.recipient.name.replace(/\s+/g, ' ').trim()
  const { delivery } = summary
  const deliveryText = delivery.kind === 'pickup' ? 'איסוף עצמי' : [delivery.method, delivery.city, delivery.country].filter(Boolean).join(', ')

  const details = [
    ['מספר הזמנה', String(summary.orderNumber ?? '')],
    ['שם הלקוח', customer],
    ['סכום ששולם', summary.total],
    ['מה הוזמן', describeOrderContents(order)],
    ['משלוח', deliveryText],
  ]

  return {
    subject: `הזמנה חדשה על שם ${customer}, סכום ${summary.total}`,
    text: [...details.map(([label, value]) => `${label}: ${value}`), '', `לפתיחת ההזמנה: ${orderAddress}`].join('\n'),
    html: [
      '<div dir="rtl" lang="he" style="font-family: Arial, sans-serif; font-size: 16px; line-height: 1.6">',
      '<p>התקבלה הזמנה חדשה באתר, והתשלום עבר.</p>',
      `<p>${details.map(([label, value]) => `${label}: <strong>${escapeHtml(value)}</strong>`).join('<br>')}</p>`,
      `<p><a href="${escapeHtml(orderAddress)}">לפתיחת ההזמנה</a></p>`,
      '</div>',
    ].join('\n'),
  }
}
