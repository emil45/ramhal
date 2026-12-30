import 'server-only'

import config from '@payload-config'
import { randomUUID } from 'node:crypto'
import { getPayload } from 'payload'

import { chooseColor, titleWithColor } from '@/lib/books/bookColors'
import { choosePaymentProviderName } from '@/lib/payment/choosePaymentProvider'
import { getPaymentProvider } from '@/lib/payment/getPaymentProvider'
import { readPaymentProviderNames } from '@/lib/payment/paymentConfiguration'
import { isOnlineOrderingOpen } from '@/lib/shop/onlineOrdering'
import { priceOrder } from '@/lib/shop/orderPricing'
import { DEFAULT_LOCALE, LOCALE_CONFIG, LOCALES } from '@/lib/locale/locale'
import { localePath } from '@/lib/locale/routes'
import { bookPrices } from '@/lib/shop/bookPrices'
import { getExchangeRates } from '@/lib/shop/exchangeRatesData'
import { getShippingRules } from '@/lib/shop/shippingData'

import type { CartItem } from '@/lib/shop/serverCart'
import type { CheckoutFormValues } from '@/lib/shop/checkoutForm'
import type { CheckoutProblem, PricingLine } from '@/lib/shop/orderPricing'
import type { Locale } from '@/lib/locale/locale'
import type { PaymentChoiceProblem } from '@/lib/payment/choosePaymentProvider'

export type PlaceOrderProblem = CheckoutProblem | PaymentChoiceProblem | { kind: 'ordering-closed' } | { kind: 'total-changed' }

export type PlaceOrderResult = { ok: true; redirectUrl: string } | { ok: false; problem: PlaceOrderProblem }

export const RETURN_PATH_SEGMENT = 'checkout/return'

/**
 * Turns a cart and a filled-in checkout form into a pending order and a
 * payment to send the customer to. Everything money-related is read from the
 * database here — the only number that arrives from the browser is the total
 * the customer was shown, and it is compared, never used.
 */
export async function placeOrder(input: {
  cart: CartItem[]
  form: CheckoutFormValues
  locale: Locale
  /** The address of this site the customer is shopping on, to return to after paying. */
  siteUrl: string
}): Promise<PlaceOrderResult> {
  const { cart, form, locale, siteUrl } = input
  // The pages hide the form, but one opened before ordering closed can still be sent.
  if (!isOnlineOrderingOpen(locale)) return { ok: false, problem: { kind: 'ordering-closed' } }

  const payload = await getPayload({ config })

  const [books, rates, shippingRules] = await Promise.all([
    payload.find({
      collection: 'books',
      where: { id: { in: cart.map((item) => item.bookId) } },
      locale,
      // A title is structural — every line needs a name — so it falls back
      // to the default locale, then any locale, like the catalogue's does.
      fallbackLocale: [DEFAULT_LOCALE, ...LOCALES],
      depth: 0,
      pagination: false,
    }),
    getExchangeRates(),
    getShippingRules(),
  ])

  const lines: PricingLine[] = []
  for (const item of cart) {
    const book = books.docs.find((candidate) => candidate.id === item.bookId)
    if (!book) continue
    // The query's own fallbackLocale chain above already guarantees a title
    // in practice; book.displayTitle is the same guarantee the type system
    // can express, since a
    // title's requiredness is now data-driven rather than schema-enforced.
    const title = book.title ?? book.displayTitle ?? ''
    // The colour is checked against the book as it is now: it may have been
    // removed since the visitor put it in the cart.
    const colorChoice = chooseColor(book.colors, item.colorId)
    if (!colorChoice.ok) return { ok: false, problem: { kind: 'book-color-unavailable', bookTitle: title } }
    lines.push({
      book: { ...book, prices: bookPrices(book, rates), title: titleWithColor(title, colorChoice.color) },
      quantity: item.quantity,
    })
  }

  const priced = priceOrder({
    currency: LOCALE_CONFIG[locale].currency,
    destinationCountry: form.countryCode,
    deliveryMethod: form.deliveryMethod,
    lines,
    rates,
    shippingRules,
  })
  if (!priced.ok) return { ok: false, problem: priced.problem }
  const { order } = priced

  if (order.total !== form.expectedTotal) return { ok: false, problem: { kind: 'total-changed' } }

  const payer = { name: form.name, email: form.email, phone: form.phone }
  const paymentChoice = choosePaymentProviderName(readPaymentProviderNames(), {
    currency: order.currency,
    destinationCountry: order.destinationCountry,
    payer,
  })
  if (!paymentChoice.ok) return { ok: false, problem: paymentChoice.problem }
  const provider = getPaymentProvider(paymentChoice.providerName)
  const publicToken = randomUUID()

  const created = await payload.create({
    collection: 'orders',
    data: {
      paymentStatus: 'pending',
      customer: {
        name: form.name,
        email: form.email,
        phone: form.phone,
        address: form.address,
      },
      lines: order.lines.map((line) => ({
        book: line.bookId,
        title: line.title,
        unitPrice: line.unitPrice,
        currency: line.currency,
        quantity: line.quantity,
        shippingUnits: line.shippingUnits,
      })),
      currency: order.currency,
      subtotal: order.subtotal,
      shippingCost: order.shippingCost,
      total: order.total,
      exchangeRate: order.exchangeRate,
      shippingZone: order.shippingZone,
      destinationCountry: order.destinationCountry,
      deliveryMethod: order.deliveryMethod,
      isPickup: order.deliveryMethod === 'pickup',
      locale,
      provider: provider.name,
      publicToken,
    },
  })

  const payment = await provider.createPayment({
    orderNumber: created.id,
    currency: order.currency,
    total: order.total,
    locale,
    payer,
    returnUrl: new URL(localePath(locale, `/${RETURN_PATH_SEGMENT}/${publicToken}`), siteUrl).toString(),
  })

  await payload.update({ collection: 'orders', id: created.id, data: { providerRef: payment.providerRef } })

  return { ok: true, redirectUrl: payment.redirectUrl }
}
