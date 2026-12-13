import { describe, expect, it } from 'vitest'

import { canPayInCurrency, choosePaymentProviderName } from '@/lib/payment/choosePaymentProvider'

import type { PaymentChoiceInput } from '@/lib/payment/choosePaymentProvider'

const ISRAELI_SHEKEL_ORDER: PaymentChoiceInput = { currency: 'ILS', destinationCountry: 'IL', payer: { name: 'ישראל ישראלי', email: 'buyer@example.com', phone: '050-123-4567' } }
const FRENCH_MOBILE = '+33 6 12 34 56 78'

describe('choosePaymentProviderName', () => {
  describe('with Grow and PayPal both enabled', () => {
    const enabled = ['grow', 'paypal'] as const

    it('sends a shekel order to Israel from an Israeli mobile to Grow', () => {
      expect(choosePaymentProviderName(enabled, ISRAELI_SHEKEL_ORDER)).toEqual({ ok: true, providerName: 'grow' })
    })

    it('sends an order in euros to PayPal, because Grow settles shekels only', () => {
      expect(choosePaymentProviderName(enabled, { ...ISRAELI_SHEKEL_ORDER, currency: 'EUR' })).toEqual({ ok: true, providerName: 'paypal' })
    })

    it('sends a shekel order shipping abroad to PayPal', () => {
      expect(choosePaymentProviderName(enabled, { ...ISRAELI_SHEKEL_ORDER, destinationCountry: 'US' })).toEqual({ ok: true, providerName: 'paypal' })
    })

    it('sends a payer without an Israeli mobile number to PayPal, since Grow would refuse the number', () => {
      const payer = { ...ISRAELI_SHEKEL_ORDER.payer, phone: FRENCH_MOBILE }
      expect(choosePaymentProviderName(enabled, { ...ISRAELI_SHEKEL_ORDER, payer })).toEqual({ ok: true, providerName: 'paypal' })
    })

    it('sends a payer who typed a single name to PayPal, since Grow would refuse the name', () => {
      const payer = { ...ISRAELI_SHEKEL_ORDER.payer, name: 'ישראלי' }
      expect(choosePaymentProviderName(enabled, { ...ISRAELI_SHEKEL_ORDER, payer })).toEqual({ ok: true, providerName: 'paypal' })
    })
  })

  describe('with Grow alone', () => {
    const enabled = ['grow'] as const

    it('sends a shekel order to Israel from an Israeli mobile to Grow', () => {
      expect(choosePaymentProviderName(enabled, ISRAELI_SHEKEL_ORDER)).toEqual({ ok: true, providerName: 'grow' })
    })

    it('asks for an Israeli mobile number when the payer typed a foreign one, since they can correct it', () => {
      const payer = { ...ISRAELI_SHEKEL_ORDER.payer, phone: FRENCH_MOBILE }
      expect(choosePaymentProviderName(enabled, { ...ISRAELI_SHEKEL_ORDER, payer })).toEqual({ ok: false, problem: { kind: 'payment-needs-israeli-payer' } })
    })

    it('asks for a full name when the payer typed a single name', () => {
      const payer = { ...ISRAELI_SHEKEL_ORDER.payer, name: 'ישראלי' }
      expect(choosePaymentProviderName(enabled, { ...ISRAELI_SHEKEL_ORDER, payer })).toEqual({ ok: false, problem: { kind: 'payment-needs-israeli-payer' } })
    })

    it('reports online payment unavailable for an order in euros', () => {
      expect(choosePaymentProviderName(enabled, { ...ISRAELI_SHEKEL_ORDER, currency: 'EUR' })).toEqual({ ok: false, problem: { kind: 'payment-not-available' } })
    })

    it('reports online payment unavailable for a shekel order shipping abroad', () => {
      expect(choosePaymentProviderName(enabled, { ...ISRAELI_SHEKEL_ORDER, destinationCountry: 'FR' })).toEqual({ ok: false, problem: { kind: 'payment-not-available' } })
    })
  })

  it('uses PayPal for everything when it is the only provider', () => {
    expect(choosePaymentProviderName(['paypal'], ISRAELI_SHEKEL_ORDER)).toEqual({ ok: true, providerName: 'paypal' })
  })

  it('uses the mock for everything when it is the only provider', () => {
    expect(choosePaymentProviderName(['mock'], { ...ISRAELI_SHEKEL_ORDER, currency: 'USD' })).toEqual({ ok: true, providerName: 'mock' })
  })
})

describe('canPayInCurrency', () => {
  it('accepts only shekels when Grow is the only provider', () => {
    expect(canPayInCurrency(['grow'], 'ILS')).toBe(true)
    expect(canPayInCurrency(['grow'], 'EUR')).toBe(false)
    expect(canPayInCurrency(['grow'], 'USD')).toBe(false)
  })

  it('accepts every currency once PayPal is enabled beside Grow', () => {
    expect(canPayInCurrency(['grow', 'paypal'], 'USD')).toBe(true)
  })

  it('accepts every currency under the mock', () => {
    expect(canPayInCurrency(['mock'], 'EUR')).toBe(true)
  })
})
