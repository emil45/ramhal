import 'server-only'

import { savedUntilEdit } from '@/lib/platform/savedUntilEdit'
import { findCartBooks } from '@/lib/shop/cartBooksData'
import { getExchangeRates } from '@/lib/shop/exchangeRatesData'
import { getShippingRules } from '@/lib/shop/shippingData'

import type { CartBook } from '@/lib/shop/cartBooksData'
import type { ExchangeRates } from '@/lib/shop/exchangeRates'
import type { ShippingRules } from '@/lib/shop/shipping'

type SavedShop = { books: CartBook[]; rates: ExchangeRates; shippingRules: ShippingRules }

/**
 * Everything the cart needs to know about the shop, so that adding a book and opening the cart do not wake the
 * database. The whole catalogue is one saved value, so a made-up book id finds nothing instead of asking for it.
 * An order is never priced from this, only from the database itself (`placeOrder`).
 */
export const getSavedShop = savedUntilEdit('shop', async (locale): Promise<SavedShop> => {
  const [rates, shippingRules] = await Promise.all([getExchangeRates(), getShippingRules()])
  return { books: await findCartBooks(locale, rates), rates, shippingRules }
})
