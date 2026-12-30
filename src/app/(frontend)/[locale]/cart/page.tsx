import { ShoppingBag } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { CartDelivery } from '@/components/storefront/CartDelivery'
import { CartLineControls } from '@/components/storefront/CartLineControls'
import { CoverImage } from '@/components/storefront/CoverImage'
import { OrderingClosedNotice } from '@/components/storefront/OrderingClosedNotice'
import { SectionHeading } from '@/components/storefront/SectionHeading'
import { buttonVariants } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Separator } from '@/components/ui/separator'
import { getDictionary } from '@/app/(frontend)/dictionary'
import { collectBookImages } from '@/lib/books/bookImages'
import { cartBookCount, cartSubtotal } from '@/lib/shop/cart'
import { readDeliveryMethod } from '@/lib/shop/deliveryMethod'
import { getDestinationChoice } from '@/lib/shop/destinationData'
import { getExchangeRates } from '@/lib/shop/exchangeRatesData'
import { deliveryOptions, ISRAEL_COUNTRY_CODE, isRegisteredMailFree, pickDeliveryOption } from '@/lib/shop/shipping'
import { getShippingRules } from '@/lib/shop/shippingData'
import { isLocale, LOCALE_CONFIG } from '@/lib/locale/locale'
import { formatPrice, roundMoney, selectPrice } from '@/lib/shop/price'
import { bookPath, cataloguePath, localePath } from '@/lib/locale/routes'
import { getContactDetails } from '@/lib/content/siteSettingsData'
import { isOnlineOrderingOpen } from '@/lib/shop/onlineOrdering'
import { getCartLines } from '@/lib/shop/serverCart'
import { cn } from '@/lib/utils'

// Reads the session cookie, so it can never be statically generated — the
// shop half of the site is always dynamic.
export const dynamic = 'force-dynamic'

export default async function CartPage({ params, searchParams }: PageProps<'/[locale]/cart'>) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()

  const dict = getDictionary(locale)

  if (!isOnlineOrderingOpen(locale)) {
    const contact = await getContactDetails(locale)
    return (
      <div className="page-container transaction-page">
        <SectionHeading as="h1">{dict.cart.title}</SectionHeading>
        <OrderingClosedNotice dict={dict} email={contact.email} />
      </div>
    )
  }

  const { currency } = LOCALE_CONFIG[locale]

  const [lines, rates, shippingRules] = await Promise.all([getCartLines(locale), getExchangeRates(), getShippingRules()])

  if (lines.length === 0) {
    return (
      <div className="page-container transaction-page">
        <SectionHeading as="h1">{dict.cart.title}</SectionHeading>
        <Empty className="border border-border bg-paper-quiet py-16">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <ShoppingBag />
            </EmptyMedia>
            <EmptyTitle className="type-subheading!">{dict.cart.empty}</EmptyTitle>
          </EmptyHeader>
          <Link href={cataloguePath(locale)} className={buttonVariants({ size: 'lg' })}>
            {dict.cart.browse}
          </Link>
        </Empty>
      </div>
    )
  }

  const { country, delivery: requestedMethod } = await searchParams
  const { countries, countryCode } = await getDestinationChoice(locale, shippingRules, country)
  if (!countryCode) throw new Error('The shop has no country to ship to.')

  const subtotal = cartSubtotal(lines, currency)
  const subtotalInShekels = cartSubtotal(lines, 'ILS')
  const options = deliveryOptions(shippingRules, { countryCode, bookCount: cartBookCount(lines), subtotalInShekels }, currency, rates)
  const delivery = pickDeliveryOption(options, readDeliveryMethod(requestedMethod))
  if (!delivery) throw new Error(`The shipping rates have no way to deliver to ${countryCode}.`)

  const { israel } = shippingRules
  const money = (amount: number) => formatPrice(amount, currency, locale)

  return (
    <div className="page-container transaction-page">
      <SectionHeading as="h1">{dict.cart.title}</SectionHeading>

      <div className="grid gap-10 lg:grid-cols-[1fr_22rem] lg:items-start lg:gap-14">
        <ul className="flex flex-col">
          {lines.map((line) => {
            const lineAmount = selectPrice(line.book, currency)
            // The chosen colour's own picture, else the book's cover.
            const cover = collectBookImages(null, line.color?.images)[0] ?? collectBookImages(line.book.cover, [])[0] ?? null
            return (
              <li key={`${line.book.id}-${line.color?.id ?? 'plain'}`} className="flex gap-5 border-b border-border py-6 first:pt-0">
                <div className="w-24 shrink-0 sm:w-28">
                  <CoverImage
                    book={{
                      bookLanguage: line.book.bookLanguage,
                      categorySlug: typeof line.book.category === 'object' ? line.book.category?.slug : null,
                    }}
                    cover={cover}
                    sizes="112px"
                    // A book can legitimately have no title in the current
                    // locale — the typeset cover falls back to the same he -> fr -> en
                    // display title the admin uses, not to blank.
                    title={line.book.title ?? line.book.displayTitle ?? ''}
                  />
                </div>
                <div className="flex flex-1 flex-col gap-2">
                  <div className="flex items-start justify-between gap-4">
                    <Link href={bookPath(locale, line.book.urlSlug)} className="type-subheading hover:text-teal">
                      {line.book.title ?? line.book.displayTitle}
                    </Link>
                    <span className="shrink-0 text-lg font-semibold tabular-nums text-teal-deep">
                      {lineAmount !== null ? money(lineAmount * line.quantity) : '—'}
                    </span>
                  </div>
                  {line.color ? (
                    <span className="text-sm text-muted-foreground">
                      {dict.book.colorLabel}: {line.color.name}
                    </span>
                  ) : null}
                  {lineAmount !== null && line.quantity > 1 ? (
                    <span className="text-sm text-muted-foreground tabular-nums">
                      {money(lineAmount)} × {line.quantity}
                    </span>
                  ) : null}
                  <div className="mt-auto pt-2">
                    <CartLineControls bookId={line.book.id} colorId={line.color?.id ?? null} locale={locale} quantity={line.quantity} />
                  </div>
                </div>
              </li>
            )
          })}
        </ul>

        <Card className="order-summary lg:sticky lg:top-6">
          <CardHeader>
            <CardTitle className="type-subheading!">{dict.checkout.summaryHeading}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">{dict.cart.subtotal}</span>
              <span className="font-medium tabular-nums">{money(subtotal)}</span>
            </div>
            <CartDelivery
              countries={{
                label: dict.cart.shipTo,
                choices: countries.map(({ code, name }) => ({ value: code, label: name })),
                chosen: countryCode,
              }}
              methods={{
                label: dict.cart.deliveryMethod,
                choices: options.map(({ method, amount }) => ({
                  value: method,
                  label: `${dict.checkout.deliveryMethods[method]} · ${amount === 0 ? dict.checkout.shippingFree : money(amount)}`,
                })),
                chosen: delivery.method,
              }}
            />
            <div className="flex justify-between">
              <span className="text-muted-foreground">{dict.checkout.shipping}</span>
              <span className="font-medium tabular-nums">{delivery.amount === 0 ? dict.checkout.shippingFree : money(delivery.amount)}</span>
            </div>

            {countryCode === ISRAEL_COUNTRY_CODE && israel.freeRegisteredMailAbove !== null && (
              <p className="rounded-sm bg-study-paper px-3 py-2 font-medium text-teal-deep">
                {isRegisteredMailFree(israel, subtotalInShekels)
                  ? dict.cart.freeRegisteredMailReached
                  : dict.book.freeRegisteredMailAbove(formatPrice(israel.freeRegisteredMailAbove, 'ILS', locale))}
              </p>
            )}

            <Separator />
            <div className="flex items-baseline justify-between text-base font-semibold">
              <span>{dict.cart.total}</span>
              <span className="text-xl tabular-nums text-teal-deep">{money(roundMoney(subtotal + delivery.amount))}</span>
            </div>
          </CardContent>
          <CardFooter>
            <Link href={`${localePath(locale, '/checkout')}?${new URLSearchParams({ country: countryCode, delivery: delivery.method })}`} className={cn(buttonVariants({ size: 'lg' }), 'w-full')}>
              {dict.cart.proceedToCheckout}
            </Link>
          </CardFooter>
        </Card>
      </div>
    </div>
  )
}
