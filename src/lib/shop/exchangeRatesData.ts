import 'server-only'

import config from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'

import type { ExchangeRates } from '@/lib/shop/exchangeRates'

/** The rates the shop's dollar and euro prices are worked out at, as an editor last saved them. */
export const getExchangeRates = cache(async (): Promise<ExchangeRates> => {
  const payload = await getPayload({ config })
  const { usd, eur } = await payload.findGlobal({ slug: 'exchangeRates' })
  return { USD: usd, EUR: eur }
})
