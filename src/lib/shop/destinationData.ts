import 'server-only'

import { headers } from 'next/headers'

import { LOCALE_CONFIG } from '@/lib/locale/locale'
import { defaultDestinationCountry } from '@/lib/shop/defaultDestination'
import { servedCountries } from '@/lib/shop/shipping'

import type { Locale } from '@/lib/locale/locale'
import type { ShippingRules } from '@/lib/shop/shipping'

// Set by Cloudflare from the visitor's IP; absent under `next dev`, in which case the language's country is used.
const VISITOR_COUNTRY_HEADER = 'cf-ipcountry'

export type DestinationCountry = { code: string; name: string }

/**
 * The countries a customer can pick and the one already picked for them. The
 * cart and the checkout both open on this, so the shipping price quoted in the
 * cart is the one checkout starts from. `chosenCountry` is the page's own
 * `country` search parameter, which anyone can type anything into.
 */
export async function getDestinationChoice(
  locale: Locale,
  shippingRules: ShippingRules,
  chosenCountry: string | string[] | undefined,
): Promise<{ countries: DestinationCountry[]; countryCode: string | undefined }> {
  const { estimatedShippingCountry, intlTag } = LOCALE_CONFIG[locale]
  const codes = servedCountries(shippingRules)
  const names = new Intl.DisplayNames(intlTag, { type: 'region' })

  return {
    countries: codes.map((code) => ({ code, name: names.of(code) ?? code })),
    countryCode: defaultDestinationCountry({
      servedCountries: codes,
      chosenCountry: typeof chosenCountry === 'string' ? chosenCountry : null,
      visitorCountry: (await headers()).get(VISITOR_COUNTRY_HEADER),
      languageCountry: estimatedShippingCountry,
    }),
  }
}
