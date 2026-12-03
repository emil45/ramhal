import { toGrowPayer } from '@/lib/payment/growPayer'
import {
  GROW_PAYMENT_PROVIDER_NAME,
  MOCK_PAYMENT_PROVIDER_NAME,
  PAYPAL_PAYMENT_PROVIDER_NAME,
} from '@/lib/payment/paymentConfiguration'

import type { PaymentProviderName } from '@/lib/payment/paymentConfiguration'
import type { PaymentRequest } from '@/lib/payment/paymentProvider'
import type { Currency } from '@/lib/shop/currency'

export type PaymentChoiceInput = {
  currency: Currency
  destinationCountry: string
  payer: PaymentRequest['payer']
}

/**
 * Why no enabled provider can take an order. A payer Grow refuses can fix it
 * by correcting their own details; any other order cannot be paid online
 * until another provider is enabled.
 */
export type PaymentChoiceProblem = { kind: 'payment-needs-israeli-payer' } | { kind: 'payment-not-available' }

export type PaymentChoice = { ok: true; providerName: PaymentProviderName } | { ok: false; problem: PaymentChoiceProblem }

const ISRAEL_COUNTRY_CODE = 'IL'
const GROW_CURRENCY: Currency = 'ILS'

/** Grow settles shekels only, for orders shipping to Israel. */
function growServesOrder(order: Omit<PaymentChoiceInput, 'payer'>): boolean {
  return order.currency === GROW_CURRENCY && order.destinationCountry === ISRAEL_COUNTRY_CODE
}

/**
 * Which of the enabled providers takes this order. Grow is preferred where it
 * can serve the order, since its payment page needs a full name and an Israeli
 * mobile number on top of a shekel order to Israel; PayPal takes everything
 * else. The mock is only ever enabled alone, in which case it takes every order.
 */
export function choosePaymentProviderName(enabled: readonly PaymentProviderName[], order: PaymentChoiceInput): PaymentChoice {
  if (enabled.includes(MOCK_PAYMENT_PROVIDER_NAME)) return { ok: true, providerName: MOCK_PAYMENT_PROVIDER_NAME }

  const growEnabled = enabled.includes(GROW_PAYMENT_PROVIDER_NAME)
  const growServes = growEnabled && growServesOrder(order)
  if (growServes && toGrowPayer(order.payer) !== null) return { ok: true, providerName: GROW_PAYMENT_PROVIDER_NAME }
  if (enabled.includes(PAYPAL_PAYMENT_PROVIDER_NAME)) return { ok: true, providerName: PAYPAL_PAYMENT_PROVIDER_NAME }

  return { ok: false, problem: { kind: growServes ? 'payment-needs-israeli-payer' : 'payment-not-available' } }
}

/**
 * Whether any order in this currency could be paid online, so checkout can say
 * so before the customer fills in the form rather than after. Grow alone
 * serves shekels only; PayPal and the mock serve every currency.
 */
export function canPayInCurrency(enabled: readonly PaymentProviderName[], currency: Currency): boolean {
  if (enabled.includes(MOCK_PAYMENT_PROVIDER_NAME) || enabled.includes(PAYPAL_PAYMENT_PROVIDER_NAME)) return true
  return enabled.includes(GROW_PAYMENT_PROVIDER_NAME) && currency === GROW_CURRENCY
}
