import { CURRENCIES } from '../shop/currency.ts'
import { DELIVERY_METHOD_LABELS, readDeliveryMethod } from '../shop/deliveryMethod.ts'
import { FULFILMENT_STATUSES, PAYMENT_STATUSES } from '../shop/orderStatus.ts'
import { formatPrice, roundMoney } from '../shop/price.ts'
import { LOCALE_CONFIG, LOCALES } from '../locale/locale.ts'
import { formatAdminDateTime } from './adminDateTime.ts'
import { whatsAppHref } from './customerContact.ts'
import { isRecord, readText } from './readDocument.ts'

import type { Currency } from '../shop/currency.ts'
import type { FulfilmentStatus, PaymentStatus } from '../shop/orderStatus.ts'

export type OrderSummaryItem = {
  /** Empty when the book was deleted from the catalogue since. */
  bookId: number | null
  title: string
  quantity: number
  lineTotal: string
}

/** `method` is null on an order placed before customers chose how to receive it. */
export type OrderDelivery = { kind: 'pickup' } | { kind: 'post'; method: string | null; addressLines: string[]; city: string; country: string }

/** An order as the person packing it reads it: who it goes to, what goes in the parcel, and what was paid. */
export type OrderSummary = {
  orderNumber: number | null
  placedAt: string | null
  recipient: { name: string; phone: string; email: string; whatsAppHref: string | null }
  /** The language the customer shopped in, so whoever calls them knows what to expect. */
  language: string
  delivery: OrderDelivery
  items: OrderSummaryItem[]
  bookCount: number
  subtotal: string
  shipping: string
  shippingIsFree: boolean
  total: string
  paymentStatus: PaymentStatus | null
  paidAt: string | null
  /** The payment company the order went to, as stored; empty when unknown. */
  paymentProvider: string
  fulfilmentStatus: FulfilmentStatus | null
  nextSteps: FulfilmentStatus[]
  /** Whether the order can be put back to new, to undo a click made by mistake. */
  canReopen: boolean
}

const COUNTRY_NAMES = new Intl.DisplayNames(LOCALE_CONFIG.he.intlTag, { type: 'region' })

function readNumber(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : 0
}

function readOption<T extends string>(options: readonly T[], value: unknown): T | null {
  return options.find((option) => option === value) ?? null
}

function countryName(code: string): string {
  if (!code) return ''
  try {
    return COUNTRY_NAMES.of(code) ?? code
  } catch (error) {
    // A malformed code is still worth showing as typed; anything else is a real fault.
    if (error instanceof RangeError) return code
    throw error
  }
}

function money(amount: number, currency: Currency | null): string {
  return currency ? formatPrice(amount, currency, 'he') : String(amount)
}

/**
 * The fulfilment states the order can move to next, in the order they happen.
 * Packing is offered but never required, so a parcel packed and posted in one
 * go needs one click. Nothing is offered before the order is paid: an unpaid
 * order must not leave the building.
 */
export function nextFulfilmentSteps(
  paymentStatus: PaymentStatus | null,
  fulfilmentStatus: FulfilmentStatus | null,
  isPickup: boolean,
): FulfilmentStatus[] {
  if (paymentStatus !== 'paid') return []
  const handedOver: FulfilmentStatus = isPickup ? 'collected' : 'posted'
  if (fulfilmentStatus === null || fulfilmentStatus === 'new') return ['packed', handedOver]
  if (fulfilmentStatus === 'packed') return [handedOver]
  return []
}

/** "ספר אחד" / "3 ספרים", as the order page and the orders list both say it. */
export function describeBookCount(count: number): string {
  return count === 1 ? 'ספר אחד' : `${count} ספרים`
}

/**
 * Reads an order's values (as the admin form holds them, so unknown in shape)
 * into what the order page shows at the top. Missing values read as empty
 * rather than throwing, because the form briefly holds a partial order while
 * it loads.
 */
export function summariseOrder(values: unknown): OrderSummary {
  const order = isRecord(values) ? values : {}
  const customer = isRecord(order.customer) ? order.customer : {}
  const address = isRecord(customer.address) ? customer.address : {}
  const currency = readOption(CURRENCIES, order.currency)
  const paymentStatus = readOption(PAYMENT_STATUSES, order.paymentStatus)
  // A paid order with no fulfilment status has simply not been handled yet.
  const storedFulfilmentStatus = readOption(FULFILMENT_STATUSES, order.fulfilmentStatus)
  const fulfilmentStatus = paymentStatus === 'paid' ? (storedFulfilmentStatus ?? 'new') : storedFulfilmentStatus
  const isPickup = order.isPickup === true
  const deliveryMethod = readDeliveryMethod(order.deliveryMethod)
  const language = readOption(LOCALES, order.locale)
  const phone = readText(customer.phone)
  const destinationCountry = readText(order.destinationCountry)

  const items = (Array.isArray(order.lines) ? order.lines : []).filter(isRecord).map((line) => {
    const quantity = readNumber(line.quantity)
    const bookId = isRecord(line.book) ? line.book.id : line.book
    return {
      bookId: typeof bookId === 'number' ? bookId : null,
      title: readText(line.title),
      quantity,
      lineTotal: money(roundMoney(readNumber(line.unitPrice) * quantity), currency),
    }
  })

  const cityLine = [readText(address.postalCode), readText(address.city)].filter(Boolean).join(' ')
  const delivery: OrderDelivery = isPickup
    ? { kind: 'pickup' }
    : {
        kind: 'post',
        method: deliveryMethod && DELIVERY_METHOD_LABELS[deliveryMethod],
        addressLines: [readText(address.line1), readText(address.line2), cityLine].filter(Boolean),
        city: readText(address.city),
        country: countryName(destinationCountry),
      }

  const shippingCost = readNumber(order.shippingCost)
  const createdAt = readText(order.createdAt)
  const paidAt = readText(order.paidAt)
  const orderNumber = order.orderNumber ?? order.id

  return {
    orderNumber: typeof orderNumber === 'number' ? orderNumber : null,
    placedAt: createdAt ? formatAdminDateTime(createdAt) : null,
    recipient: {
      name: readText(customer.name),
      phone,
      email: readText(customer.email),
      whatsAppHref: whatsAppHref(phone, destinationCountry),
    },
    language: language ? LOCALE_CONFIG[language].label : '',
    delivery,
    items,
    bookCount: items.reduce((count, item) => count + item.quantity, 0),
    subtotal: money(readNumber(order.subtotal), currency),
    shipping: money(shippingCost, currency),
    shippingIsFree: shippingCost === 0,
    total: money(readNumber(order.total), currency),
    paymentStatus,
    paidAt: paidAt ? formatAdminDateTime(paidAt) : null,
    paymentProvider: readText(order.provider),
    fulfilmentStatus,
    nextSteps: nextFulfilmentSteps(paymentStatus, fulfilmentStatus, isPickup),
    canReopen: paymentStatus === 'paid' && fulfilmentStatus !== 'new',
  }
}
