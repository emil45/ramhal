import { OrderingClosedNotice } from '@/components/storefront/OrderingClosedNotice'
import { SectionHeading } from '@/components/storefront/SectionHeading'

import type { Dictionary } from '@/app/(frontend)/dictionary'
import type { Locale } from '@/lib/locale/locale'

/** The cart page of a language whose online ordering is closed. */
export function ClosedCart({ dict, locale }: { dict: Dictionary; locale: Locale }) {
  return (
    <div className="page-container transaction-page">
      <SectionHeading as="h1">{dict.cart.title}</SectionHeading>
      <OrderingClosedNotice dict={dict} locale={locale} />
    </div>
  )
}
