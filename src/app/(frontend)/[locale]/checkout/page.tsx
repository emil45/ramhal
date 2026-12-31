import Link from 'next/link'
import { notFound } from 'next/navigation'

import { getDictionary } from '@/app/(frontend)/dictionary'
import { CheckoutForm } from '@/components/storefront/CheckoutForm'
import { MockPaymentNotice } from '@/components/storefront/MockPaymentNotice'
import { OrderingClosedNotice } from '@/components/storefront/OrderingClosedNotice'
import { SectionHeading } from '@/components/storefront/SectionHeading'
import { buttonVariants } from '@/components/ui/button'
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty'
import { titleWithColor } from '@/lib/books/bookColors'
import { readBotCheckConfig } from '@/lib/shop/botCheckConfig'
import { cartBookCount, cartSubtotal } from '@/lib/shop/cart'
import { readDeliveryMethod } from '@/lib/shop/deliveryMethod'
import { getDestinationChoice } from '@/lib/shop/destinationData'
import { getExchangeRates } from '@/lib/shop/exchangeRatesData'
import { isLocale, LOCALE_CONFIG } from '@/lib/locale/locale'
import { canPayInCurrency } from '@/lib/payment/choosePaymentProvider'
import { isMockPaymentProviderConfigured } from '@/lib/payment/getPaymentProvider'
import { readPaymentProviderNames } from '@/lib/payment/paymentConfiguration'
import { selectPrice } from '@/lib/shop/price'
import { localePath } from '@/lib/locale/routes'
import { isOnlineOrderingOpen } from '@/lib/shop/onlineOrdering'
import { getCartLines } from '@/lib/shop/serverCart'
import { getShippingRules } from '@/lib/shop/shippingData'

// Reads the session cookie, so it can never be statically generated.
export const dynamic = 'force-dynamic'

export default async function CheckoutPage({ params, searchParams }: PageProps<'/[locale]/checkout'>) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()

  const dict = getDictionary(locale)

  if (!isOnlineOrderingOpen(locale)) {
    return (
      <div className="page-container transaction-page">
        <SectionHeading as="h1">{dict.checkout.title}</SectionHeading>
        <OrderingClosedNotice dict={dict} locale={locale} />
      </div>
    )
  }

  const { currency } = LOCALE_CONFIG[locale]

  const [lines, rates, shippingRules] = await Promise.all([getCartLines(locale), getExchangeRates(), getShippingRules()])

  if (lines.length === 0) {
    return (
      <div className="page-container transaction-page">
        <SectionHeading as="h1">{dict.checkout.title}</SectionHeading>
        <Empty className="border border-border bg-paper-quiet py-16">
          <EmptyHeader>
            <EmptyTitle className="type-subheading!">{dict.checkout.emptyCart}</EmptyTitle>
          </EmptyHeader>
          <Link href={localePath(locale, '/cart')} className={buttonVariants({ variant: 'outline', size: 'lg' })}>
            {dict.checkout.backToCart}
          </Link>
        </Empty>
      </div>
    )
  }

  // Saying so here, before the form, spares a customer filling in an address
  // for an order the shop cannot take payment for.
  if (!canPayInCurrency(readPaymentProviderNames(), currency)) {
    return (
      <div className="page-container transaction-page">
        <SectionHeading as="h1">{dict.checkout.title}</SectionHeading>
        <Empty className="border border-border bg-paper-quiet py-16">
          <EmptyHeader>
            <EmptyDescription>{dict.checkout.paymentUnavailable}</EmptyDescription>
          </EmptyHeader>
          <Link href={localePath(locale, '/cart')} className={buttonVariants({ variant: 'outline', size: 'lg' })}>
            {dict.checkout.backToCart}
          </Link>
        </Empty>
      </div>
    )
  }

  const { country, delivery } = await searchParams
  const destination = await getDestinationChoice(locale, shippingRules, country)

  return (
    <>
      {isMockPaymentProviderConfigured() && <MockPaymentNotice dict={dict} />}
      <div className="page-container transaction-page">
        <SectionHeading as="h1">{dict.checkout.title}</SectionHeading>
        <CheckoutForm
          countries={destination.countries}
          currency={currency}
          botCheckSiteKey={readBotCheckConfig(process.env)?.siteKey ?? null}
          bookCount={cartBookCount(lines)}
          defaultCountry={destination.countryCode}
          defaultDeliveryMethod={readDeliveryMethod(delivery)}
          lines={lines.map((line) => ({
            bookId: line.book.id,
            // A book can legitimately have no title in the current locale —
            // this becomes the order's own permanent snapshot of what was
            // sold, so it falls back to the same
            // he -> fr -> en display title the admin uses, never to blank.
            title: titleWithColor(line.book.title ?? line.book.displayTitle ?? '', line.color),
            colorId: line.color?.id ?? null,
            quantity: line.quantity,
            unitPrice: selectPrice(line.book, currency) ?? 0,
          }))}
          locale={locale}
          subtotal={cartSubtotal(lines, currency)}
          subtotalInShekels={cartSubtotal(lines, 'ILS')}
          rates={rates}
          shippingRules={shippingRules}
        />
      </div>
    </>
  )
}
