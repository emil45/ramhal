import { notFound } from 'next/navigation'

import { getDictionary } from '@/app/(frontend)/dictionary'
import { ClosedCart } from '@/components/storefront/ClosedCart'
import { EmptyCart } from '@/components/storefront/EmptyCart'
import { isLocale } from '@/lib/locale/locale'
import { isOnlineOrderingOpen } from '@/lib/shop/onlineOrdering'

/**
 * What /cart shows a visitor who has no cart yet (src/middleware.ts). Unlike the cart itself it is the same for
 * everyone, so it is stored like any content page and search engines opening /cart do not wake the database.
 */
export default async function EmptyCartPage({ params }: PageProps<'/[locale]/empty-cart'>) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()

  const dict = getDictionary(locale)
  return isOnlineOrderingOpen(locale) ? <EmptyCart dict={dict} locale={locale} /> : <ClosedCart dict={dict} locale={locale} />
}
