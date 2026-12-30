import { convertFromShekels } from '@/lib/shop/exchangeRates'

import type { Currency } from '@/lib/shop/currency'
import type { ExchangeRates } from '@/lib/shop/exchangeRates'

/** What a parcel up to this weight costs to send, in shekels. */
export type WeightPrice = {
  upToGrams: number
  price: number
}

export type ShippingZone = {
  name: string
  countries: string[]
  weightPrices: WeightPrice[]
  freeAboveUnits: number | null
  allowPickup: boolean
  isDefault: boolean
}

/** Everything an editor sets about shipping. */
export type ShippingRules = {
  zones: ShippingZone[]
  /** What a book nobody has weighed yet counts as, packing included. */
  defaultBookWeightGrams: number
}

/** What the cart holds, as far as posting it is concerned. */
export type Parcel = {
  units: number
  weightGrams: number
}

export type ShippingQuote = {
  zoneName: string
  currency: Currency
  amount: number
  allowPickup: boolean
}

/**
 * The zone that ships to a country: the one listing it, else the zone flagged
 * `isDefault`. Settings with neither cannot quote any order, so that throws.
 */
export function findShippingZone(zones: ShippingZone[], countryCode: string): ShippingZone {
  const zone = zones.find((candidate) => candidate.countries.includes(countryCode)) ?? zones.find((candidate) => candidate.isDefault)
  if (!zone) {
    throw new Error('No shipping zone matched the destination, and none is flagged as the default.')
  }
  return zone
}

/**
 * Countries a customer can ship to. Only those the zones list explicitly: the
 * son controls who the shop ships to by editing the zones, and a zone's
 * `isDefault` fallback is for estimates, not an open invitation to every country.
 */
export function servedCountries(zones: ShippingZone[]): string[] {
  return zones.flatMap((zone) => zone.countries)
}

/**
 * The shekel price of a weight: the lightest step that covers it. Anything
 * heavier than the heaviest step is sent as several parcels, all but the last
 * of them full.
 */
function priceForWeight(zone: Pick<ShippingZone, 'name' | 'weightPrices'>, weightGrams: number): number {
  const steps = [...zone.weightPrices].sort((a, b) => a.upToGrams - b.upToGrams)
  const heaviest = steps.at(-1)
  if (!heaviest) throw new Error(`Zone "${zone.name}" has no shipping prices.`)

  const fullParcels = Math.max(0, Math.ceil(weightGrams / heaviest.upToGrams) - 1)
  const remainingGrams = weightGrams - fullParcels * heaviest.upToGrams
  const lastParcel = steps.find((step) => step.upToGrams >= remainingGrams) ?? heaviest
  return fullParcels * heaviest.price + lastParcel.price
}

/**
 * What posting a parcel to a country costs the customer, in the currency they
 * pay in. Priced in shekels by weight, then converted exactly as book prices
 * are; free from the zone's `freeAboveUnits` books up.
 */
export function calculateShipping(
  zones: ShippingZone[],
  destination: { countryCode: string; parcel: Parcel; currency: Currency },
  rates: ExchangeRates,
): ShippingQuote {
  const { countryCode, parcel, currency } = destination
  const zone = findShippingZone(zones, countryCode)
  const isFree = zone.freeAboveUnits !== null && parcel.units >= zone.freeAboveUnits

  return {
    zoneName: zone.name,
    currency,
    amount: isFree ? 0 : convertFromShekels(priceForWeight(zone, parcel.weightGrams), currency, rates),
    allowPickup: zone.allowPickup,
  }
}
