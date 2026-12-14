import { readAppEnvironment } from '@/lib/platform/appEnvironment'

import type { Locale } from '@/lib/locale/locale'
import type { AppEnvironment } from '@/lib/platform/appEnvironment'

const PAYPAL_HOSTS = ['paypal.com', 'paypal.me'] as const

/**
 * PayPal fixes the currency of a donation link, so each language asks in the
 * currency its readers give in: shekels in Hebrew, dollars in English, euros
 * in French.
 */
export const DONATION_URL_VARIABLES: Record<Locale, string> = {
  he: 'PAYPAL_DONATION_URL_HE',
  en: 'PAYPAL_DONATION_URL_EN',
  fr: 'PAYPAL_DONATION_URL_FR',
}

function isPaypalHost(hostname: string): boolean {
  return PAYPAL_HOSTS.some((host) => hostname === host || hostname.endsWith(`.${host}`))
}

/**
 * A missing URL deliberately means "show the placeholder". A configured URL
 * must be an HTTPS PayPal destination so a typo cannot turn the donation call
 * to action into a link to an unrelated payment page.
 */
export function parsePaypalDonationUrl(value: string | undefined, variableName: string): string | null {
  const candidate = value?.trim()
  if (!candidate) return null

  let url: URL
  try {
    url = new URL(candidate)
  } catch {
    throw new Error(`${variableName} must be a valid HTTPS PayPal URL.`)
  }

  if (url.protocol !== 'https:' || !isPaypalHost(url.hostname.toLowerCase())) {
    throw new Error(`${variableName} must use HTTPS on paypal.com or paypal.me.`)
  }

  return url.toString()
}

export function resolvePaypalDonationUrl(
  environment: Readonly<Record<string, string | undefined>>,
  locale: Locale,
  appEnvironment: AppEnvironment,
): string | null {
  const variableName = DONATION_URL_VARIABLES[locale]
  const donationUrl = parsePaypalDonationUrl(environment[variableName], variableName)
  return appEnvironment === 'production' ? donationUrl : null
}

export function readPaypalDonationUrl(locale: Locale): string | null {
  return resolvePaypalDonationUrl(process.env, locale, readAppEnvironment())
}
