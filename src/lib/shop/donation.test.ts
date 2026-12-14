import { describe, expect, it } from 'vitest'

import { parsePaypalDonationUrl, resolvePaypalDonationUrl } from '@/lib/shop/donation'

const VARIABLE = 'PAYPAL_DONATION_URL_HE'

describe('parsePaypalDonationUrl', () => {
  it('uses the placeholder state when no link has been configured', () => {
    expect(parsePaypalDonationUrl(undefined, VARIABLE)).toBeNull()
    expect(parsePaypalDonationUrl('   ', VARIABLE)).toBeNull()
  })

  it('accepts secure PayPal donation destinations', () => {
    expect(parsePaypalDonationUrl('https://www.paypal.com/donate/?hosted_button_id=example', VARIABLE)).toBe(
      'https://www.paypal.com/donate/?hosted_button_id=example',
    )
    expect(parsePaypalDonationUrl('https://paypal.me/machonramhal', VARIABLE)).toBe('https://paypal.me/machonramhal')
  })

  it('names the misconfigured variable', () => {
    expect(() => parsePaypalDonationUrl('not a URL', 'PAYPAL_DONATION_URL_FR')).toThrow(/PAYPAL_DONATION_URL_FR/)
  })

  it('rejects insecure or unrelated destinations', () => {
    expect(() => parsePaypalDonationUrl('http://paypal.com/donate', VARIABLE)).toThrow(/HTTPS/)
    expect(() => parsePaypalDonationUrl('https://paypal.com.example.org/donate', VARIABLE)).toThrow(/paypal\.com/)
    expect(() => parsePaypalDonationUrl('not a URL', VARIABLE)).toThrow(/valid HTTPS/)
  })
})

describe('resolvePaypalDonationUrl', () => {
  const shekelUrl = 'https://www.paypal.com/donate/?hosted_button_id=shekels'
  const dollarUrl = 'https://www.paypal.com/donate/?hosted_button_id=dollars'
  const euroUrl = 'https://www.paypal.com/donate/?hosted_button_id=euros'
  const environment = {
    PAYPAL_DONATION_URL_HE: shekelUrl,
    PAYPAL_DONATION_URL_EN: dollarUrl,
    PAYPAL_DONATION_URL_FR: euroUrl,
  }

  it('gives each language its own link', () => {
    expect(resolvePaypalDonationUrl(environment, 'he', 'production')).toBe(shekelUrl)
    expect(resolvePaypalDonationUrl(environment, 'en', 'production')).toBe(dollarUrl)
    expect(resolvePaypalDonationUrl(environment, 'fr', 'production')).toBe(euroUrl)
  })

  it('shows the placeholder for a language whose link is not configured', () => {
    expect(resolvePaypalDonationUrl({ PAYPAL_DONATION_URL_HE: shekelUrl }, 'fr', 'production')).toBeNull()
  })

  it('activates a configured link only in production', () => {
    expect(resolvePaypalDonationUrl(environment, 'he', 'demo')).toBeNull()
    expect(resolvePaypalDonationUrl(environment, 'he', 'development')).toBeNull()
  })
})
