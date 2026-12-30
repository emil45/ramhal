import 'server-only'

import config from '@payload-config'
import { getPayload } from 'payload'

import type { ShippingRules } from '@/lib/shop/shipping'

export async function getShippingRules(): Promise<ShippingRules> {
  const payload = await getPayload({ config })
  const { defaultBookWeightGrams, zones } = await payload.findGlobal({ slug: 'shippingRates' })

  return {
    defaultBookWeightGrams,
    zones: zones.map((zone) => ({
      name: zone.name,
      countries: zone.countries,
      weightPrices: zone.weightPrices.map(({ upToGrams, price }) => ({ upToGrams, price })),
      freeAboveUnits: zone.freeAboveUnits ?? null,
      allowPickup: zone.allowPickup ?? false,
      isDefault: zone.isDefault ?? false,
    })),
  }
}
