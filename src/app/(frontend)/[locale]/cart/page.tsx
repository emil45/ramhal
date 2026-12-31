import Link from 'next/link'
import { notFound } from 'next/navigation'

import { CartDelivery } from '@/components/storefront/CartDelivery'
import { CartLineControls } from '@/components/storefront/CartLineControls'
import { ClosedCart } from '@/components/storefront/ClosedCart'
import { CoverImage } from '@/components/storefront/CoverImage'
import { EmptyCart } from '@/components/storefront/EmptyCart'
import { RemoveMissingBooks } from '@/components/storefront/RemoveMissingBooks'
import { SectionHeading } from '@/components/storefront/SectionHeading'
import { buttonVariants } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { getDictionary } from '@/app/(frontend)/dictionary'
import { cartBookCount, cartSubtotal } from '@/lib/shop/cart'
import { readDeliveryMethod } from '@/lib/shop/deliveryMethod'
import { getDestinationChoice } from '@/lib/shop/destinationData'
import { deliveryOptions, ISRAEL_COUNTRY_CODE, isRegisteredMailFree, pickDeliveryOption } from '@/lib/shop/shipping'
import { isLocale, LOCALE_CONFIG } from '@/lib/locale/locale'
import { formatPrice, roundMoney, selectPrice } from '@/lib/shop/price'
import { bookPath, localePath } from '@/lib/locale/routes'
import { isOnlineOrderingOpen } from '@/lib/shop/onlineOrdering'
import { toCartLines } from '@/lib/shop/cartLines'
import { getSavedShop } from '@/lib/shop/savedShop'
import { readCart } from '@/lib/shop/serverCart'
import { cn } from '@/lib/utils'

// Reads the cart's cookie, so it can never be statically generated.
export const dynamic = 'force-dynamic'

export default async function CartPage({ params, searchParams }: PageProps<'/[locale]/cart'>) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()

  const dict = getDictionary(locale)

  if (!isOnlineOrderingOpen(locale)) return <ClosedCart dict={dict} locale={locale} />

  const { currency } = LOCALE_CONFIG[locale]

  const [items, { books, rates, shippingRules }] = await Promise.all([readCart(), getSavedShop(locale)])
  const { lines, missing } = toCartLines(items, books)

  if (lines.length === 0) {
    return (
      <>
        <RemoveMissingBooks missing={missing} />
        <EmptyCart dict={dict} locale={locale} />
      </>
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
      <RemoveMissingBooks missing={missing} />
      <SectionHeading as="h1">{dict.cart.title}</SectionHeading>

      <div className="grid gap-10 lg:grid-cols-[1fr_22rem] lg:items-start lg:gap-14">
        <ul className="flex flex-col">
          {lines.map((line) => {
            const lineAmount = selectPrice(line.book, currency)
            // The chosen colour's own picture, else the book's cover.
            const cover = line.color?.cover ?? line.book.cover
            return (
              <li key={`${line.bookId}-${line.colorId ?? 'plain'}`} className="flex gap-5 border-b border-border py-6 first:pt-0">
                <div className="w-24 shrink-0 sm:w-28">
                  <CoverImage
                    book={line.book}
                    cover={cover}
                    sizes="112px"
                    title={line.book.title}
                  />
                </div>
                <div className="flex flex-1 flex-col gap-2">
                  <div className="flex items-start justify-between gap-4">
                    <Link href={bookPath(locale, line.book.urlSlug)} className="type-subheading hover:text-teal">
                      {line.book.title}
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
                    <CartLineControls bookId={line.bookId} colorId={line.colorId} locale={locale} quantity={line.quantity} />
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
            {/* Not fetched ahead: the checkout reads the database, and most visitors to the cart do not go on to it. */}
            <Link prefetch={false} href={`${localePath(locale, '/checkout')}?${new URLSearchParams({ country: countryCode, delivery: delivery.method })}`} className={cn(buttonVariants({ size: 'lg' }), 'w-full')}>
              {dict.cart.proceedToCheckout}
            </Link>
          </CardFooter>
        </Card>
      </div>
    </div>
  )
}
