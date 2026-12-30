import { convertFromShekels } from '@/lib/shop/exchangeRates'

import type { Currency } from '@/lib/shop/currency'
import type { DeliveryMethod } from '@/lib/shop/deliveryMethod'
import type { ExchangeRates } from '@/lib/shop/exchangeRates'

export const ISRAEL_COUNTRY_CODE = 'IL'
const ISRAEL_ZONE_NAME = 'ישראל'

/** What sending an order in Israel costs, in shekels, whatever is in it. */
export type IsraelShipping = {
  registeredMailPrice: number
  courierPrice: number
  /** Books costing more than this go by registered mail for free; null when they never do. */
  freeRegisteredMailAbove: number | null
}

/** What sending up to this many books costs, in shekels. */
export type BookCountPrice = {
  upToBooks: number
  price: number
}

export type ShippingZone = {
  name: string
  countries: string[]
  bookCountPrices: BookCountPrice[]
}

/** Everything an editor sets about shipping. */
export type ShippingRules = {
  israel: IsraelShipping
  abroad: { isOpen: boolean; zones: ShippingZone[] }
}

/** What is being sent and where, as far as its price is concerned. */
export type Shipment = {
  countryCode: string
  bookCount: number
  /** The books alone, in shekels whatever the customer pays in, because the free-shipping threshold is. */
  subtotalInShekels: number
}

export type DeliveryOption = {
  method: DeliveryMethod
  zoneName: string
  /** In the currency the options were asked for. */
  amount: number
}

/** Countries a customer can order to: Israel, and the zones abroad once they are open. */
export function servedCountries({ abroad }: ShippingRules): string[] {
  const countriesAbroad = abroad.isOpen ? abroad.zones.flatMap((zone) => zone.countries) : []
  return [...new Set([ISRAEL_COUNTRY_CODE, ...countriesAbroad])]
}

/**
 * The shekel price of a number of books: the smallest step that covers it.
 * More books than the largest step are sent as several parcels, all but the
 * last of them full.
 */
function priceForBooks(zone: ShippingZone, bookCount: number): number {
  const steps = [...zone.bookCountPrices].sort((a, b) => a.upToBooks - b.upToBooks)
  const largest = steps.at(-1)
  if (!largest) throw new Error(`Zone "${zone.name}" has no shipping prices.`)

  const fullParcels = Math.max(0, Math.ceil(bookCount / largest.upToBooks) - 1)
  const remainingBooks = bookCount - fullParcels * largest.upToBooks
  const lastParcel = steps.find((step) => step.upToBooks >= remainingBooks) ?? largest
  return fullParcels * largest.price + lastParcel.price
}

export function isRegisteredMailFree({ freeRegisteredMailAbove }: IsraelShipping, subtotalInShekels: number): boolean {
  return freeRegisteredMailAbove !== null && subtotalInShekels > freeRegisteredMailAbove
}

/**
 * The ways an order can reach its customer, each with its price, the usual one
 * first; none for a country the shop does not send to. Prices are set in
 * shekels and converted exactly as book prices are. The cart, the checkout
 * form and the server all price through this, so they always agree.
 */
export function deliveryOptions(rules: ShippingRules, shipment: Shipment, currency: Currency, rates: ExchangeRates): DeliveryOption[] {
  const { countryCode, bookCount, subtotalInShekels } = shipment
  if (!servedCountries(rules).includes(countryCode)) return []

  const option = (method: DeliveryMethod, zoneName: string, shekels: number): DeliveryOption => ({
    method,
    zoneName,
    amount: convertFromShekels(shekels, currency, rates),
  })

  if (countryCode === ISRAEL_COUNTRY_CODE) {
    const { israel } = rules
    return [
      option('registeredMail', ISRAEL_ZONE_NAME, isRegisteredMailFree(israel, subtotalInShekels) ? 0 : israel.registeredMailPrice),
      option('courier', ISRAEL_ZONE_NAME, israel.courierPrice),
      option('pickup', ISRAEL_ZONE_NAME, 0),
    ]
  }

  const zone = rules.abroad.zones.find((candidate) => candidate.countries.includes(countryCode))
  return zone ? [option('airmail', zone.name, priceForBooks(zone, bookCount))] : []
}

/** The option a page shows as picked: the one asked for when it is on offer, else the usual one. */
export function pickDeliveryOption(options: DeliveryOption[], method: DeliveryMethod | null): DeliveryOption | undefined {
  return options.find((option) => option.method === method) ?? options[0]
}
