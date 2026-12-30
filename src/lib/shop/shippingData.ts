import 'server-only'

import config from '@payload-config'
import { getPayload } from 'payload'

import type { ShippingRules } from '@/lib/shop/shipping'

export async function getShippingRules(): Promise<ShippingRules> {
  const payload = await getPayload({ config })
  const { israel, abroad } = await payload.findGlobal({ slug: 'shippingRates' })

  return {
    israel: {
      registeredMailPrice: israel.registeredMailPrice,
      courierPrice: israel.courierPrice,
      freeRegisteredMailAbove: israel.freeRegisteredMailAbove ?? null,
    },
    abroad: {
      isOpen: abroad?.isOpen ?? false,
      zones: (abroad?.zones ?? []).map(({ name, countries, bookCountPrices }) => ({
        name,
        countries,
        bookCountPrices: bookCountPrices.map(({ upToBooks, price }) => ({ upToBooks, price })),
      })),
    },
  }
}
