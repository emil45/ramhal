'use client'

import { useEffect, useState } from 'react'

import { readExchangeRates } from '../../lib/admin/readExchangeRates.ts'

import type { ExchangeRates } from '../../lib/shop/exchangeRates.ts'

/** The shop's saved exchange rates, or null until they have loaded. */
export function useExchangeRates(): ExchangeRates | null {
  const [rates, setRates] = useState<ExchangeRates | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/globals/exchangeRates?depth=0', { credentials: 'include', signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((settings: unknown) => setRates(readExchangeRates(settings)))
      .catch((error) => {
        if (error.name !== 'AbortError') throw error
      })

    return () => controller.abort()
  }, [])

  return rates
}
