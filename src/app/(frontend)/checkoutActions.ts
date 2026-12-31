'use server'

import { headers } from 'next/headers'
import { redirect } from 'next/navigation'

import { BOT_CHECK_FIELD, verifyBotCheck } from '@/lib/shop/botCheck'
import { readBotCheckConfig } from '@/lib/shop/botCheckConfig'
import { parseCheckoutForm } from '@/lib/shop/checkoutForm'
import { isLocale } from '@/lib/locale/locale'
import { readServerUrl } from '@/lib/platform/serverUrl'
import { siteUrlForHost } from '@/lib/platform/siteAddress'
import { placeOrder } from '@/lib/shop/placeOrder'
import { getCartItems } from '@/lib/shop/serverCart'

import type { CheckoutFormErrors } from '@/lib/shop/checkoutForm'
import type { PlaceOrderProblem } from '@/lib/shop/placeOrder'

export type CheckoutActionProblem = PlaceOrderProblem | { kind: 'bot-check-refused' }

export type CheckoutActionState = {
  fieldErrors?: CheckoutFormErrors
  problem?: CheckoutActionProblem
  /** What the customer typed, handed back because React clears an
   * uncontrolled form once its action finishes — a rejected submission must
   * not wipe out their address. */
  submitted: Record<string, string>
} | null

/**
 * Submitting the checkout form. Success never returns: the customer is sent
 * on to the payment provider's page. The cart is deliberately left alone
 * here — it is cleared only once the order is actually paid (see the return
 * route), so a declined or abandoned payment costs the customer nothing.
 */
export async function submitCheckout(
  locale: string,
  _previous: CheckoutActionState,
  formData: FormData,
): Promise<CheckoutActionState> {
  if (!isLocale(locale)) throw new Error(`Unknown locale "${locale}".`)

  const submitted = Object.fromEntries([...formData.entries()].filter((entry): entry is [string, string] => typeof entry[1] === 'string'))

  const parsed = parseCheckoutForm(formData)
  if (!parsed.ok) return { fieldErrors: parsed.errors, submitted }

  // Before anything is read or written, and before the payment provider, whose free
  // allowance a robot could otherwise use up.
  const botCheck = readBotCheckConfig(process.env)
  if (botCheck && (await verifyBotCheck(botCheck.secretKey, formData.get(BOT_CHECK_FIELD))) === 'refused') {
    return { problem: { kind: 'bot-check-refused' }, submitted }
  }

  const siteUrl = siteUrlForHost(readServerUrl(), (await headers()).get('host'))
  const result = await placeOrder({ cart: await getCartItems(), form: parsed.values, locale, siteUrl })
  if (!result.ok) return { problem: result.problem, submitted }

  redirect(result.redirectUrl)
}
