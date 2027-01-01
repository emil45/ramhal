import { ChevronLeft, Headphones, PackageCheck, Store, Truck } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { AddToCartButton } from '@/components/storefront/AddToCartButton'
import { BookBadges } from '@/components/storefront/BookBadges'
import { BookCourseCallout } from '@/components/storefront/BookCourseCallout'
import { BookColorPicker } from '@/components/storefront/BookColorPicker'
import { BookColorProvider } from '@/components/storefront/BookColorContext'
import { BookImageGallery } from '@/components/storefront/BookImageGallery'
import { BookPreviewButton } from '@/components/storefront/BookPreviewButton'
import { PriceTag } from '@/components/storefront/PriceTag'
import { ProductCard } from '@/components/storefront/ProductCard'
import { RichText } from '@/components/storefront/RichText'
import { OrderingClosedNotice } from '@/components/storefront/OrderingClosedNotice'
import { SectionHeading } from '@/components/storefront/SectionHeading'
import { Card, CardContent } from '@/components/ui/card'
import { getDictionary } from '@/app/(frontend)/dictionary'
import { shareCard } from '@/app/(frontend)/shareCard'
import { isOutOfStock, isPurchasable, selectFeaturedBooks } from '@/lib/books/availability'
import { collectBookImages } from '@/lib/books/bookImages'
import { bookData } from '@/lib/books/bookData'
import { bookPreviewUrl } from '@/lib/books/bookPreview'
import { bookSearchText } from '@/lib/books/bookSearchText'
import { getBookUrlSlugs, getCatalogueBookBySlug, getRelatedBooks } from '@/lib/books/booksData'
import { shelfOf } from '@/lib/books/catalogueView'
import { BOOK_SEGMENT, bookPath, cataloguePath, contactPath, recordedSeriesPath } from '@/lib/locale/routes'
import { excerpt } from '@/lib/content/excerpt'
import { getHomeOpening } from '@/lib/content/homeOpeningData'
import { scriptJson } from '@/lib/content/organizationData'
import { getCoursesForBook } from '@/lib/courses/coursesData'
import { getRecordedSeriesForBook } from '@/lib/courses/recordingsData'
import { isLocale, LOCALE_CONFIG, LOCALES } from '@/lib/locale/locale'
import { pageAddresses } from '@/lib/locale/pageAddresses'
import { readServerUrl } from '@/lib/platform/serverUrl'
import { bookSharePicture } from '@/lib/platform/sharePicture'
import { getShippingRules } from '@/lib/shop/shippingData'
import { isOnlineOrderingOpen } from '@/lib/shop/onlineOrdering'
import { formatPrice, selectPrice } from '@/lib/shop/price'
import { selectSale } from '@/lib/shop/salePrice'

import type { Metadata } from 'next'
import type { CatalogueBookDetail } from '@/lib/books/booksData'
import type { Locale } from '@/lib/locale/locale'

const RELATED_BOOK_COUNT = 4

function publisherOf(book: CatalogueBookDetail, locale: Locale): string | null {
  return book.publisherName ?? (shelfOf(book) === 'institute' ? getDictionary(locale).book.publisherValue : null)
}

async function searchTextOf(book: CatalogueBookDetail, locale: Locale): Promise<string> {
  const dict = getDictionary(locale)
  const publisher = publisherOf(book, locale)
  return bookSearchText({
    title: book.displayTitle,
    description: excerpt(book.description),
    subtitle: book.subtitle,
    facts: [
      ...(book.bookLanguage === 'unknown' ? [] : [`${dict.book.language}: ${dict.bookLanguageLabel[book.bookLanguage]}`]),
      ...(publisher ? [`${dict.book.publisher}: ${publisher}`] : []),
    ],
    tagline: (await getHomeOpening(locale)).tagline,
  })
}

export async function generateStaticParams() {
  const slugs = await getBookUrlSlugs()
  return LOCALES.flatMap((locale) => slugs.map((slug) => ({ locale, bookWord: BOOK_SEGMENT[locale], slug })))
}

export async function generateMetadata({ params }: PageProps<'/[locale]/[bookWord]/[slug]'>): Promise<Metadata> {
  const { locale, bookWord, slug } = await params
  if (!isLocale(locale) || decodeURIComponent(bookWord) !== BOOK_SEGMENT[locale]) return {}

  const book = await getCatalogueBookBySlug(locale, decodeURIComponent(slug))
  if (!book) return {}

  const [cover] = collectBookImages(book.cover, book.gallery)
  return {
    title: book.displayTitle,
    description: await searchTextOf(book, locale),
    openGraph: shareCard(locale, bookSharePicture(cover)),
    alternates: pageAddresses(locale, (target) => bookPath(target, book.urlSlug)),
  }
}

export default async function BookPage({ params }: PageProps<'/[locale]/[bookWord]/[slug]'>) {
  const rawParams = await params
  const locale = rawParams.locale
  // Next does not decode non-ASCII dynamic segments (verified: a Hebrew
  // bookWord/slug arrives here still percent-encoded), unlike a normal
  // navigation's resolved pathname — decode explicitly before comparing
  // against real values.
  const bookWord = decodeURIComponent(rawParams.bookWord)
  const slug = decodeURIComponent(rawParams.slug)
  if (!isLocale(locale) || bookWord !== BOOK_SEGMENT[locale]) notFound()

  const dict = getDictionary(locale)
  const book = await getCatalogueBookBySlug(locale, slug)
  if (!book) notFound()
  const [courses, recordedSeries, relatedCandidates, shippingRules, searchText] = await Promise.all([
    getCoursesForBook(locale, book.id),
    getRecordedSeriesForBook(book.id),
    getRelatedBooks(locale, book),
    getShippingRules(),
    searchTextOf(book, locale),
  ])

  const { currency } = LOCALE_CONFIG[locale]
  const relatedBooks = selectFeaturedBooks(relatedCandidates, currency, RELATED_BOOK_COUNT)
  const sale = selectSale(book, currency)
  const publisher = publisherOf(book, locale)
  const purchasable = isPurchasable(book, currency)
  const unavailable = isOutOfStock(book)
    ? { title: dict.book.outOfStockTitle, body: dict.book.outOfStockBody }
    : { title: dict.book.unavailableTitle, body: dict.book.unavailableBody }
  const images = collectBookImages(book.cover, book.gallery)
  const previewUrl = bookPreviewUrl(book.previewPdf)
  const colors = (book.colors ?? []).flatMap((color) =>
    color.id ? [{ id: color.id, name: color.name, swatch: color.swatch, images: collectBookImages(null, color.images) }] : [],
  )
  const serverUrl = readServerUrl()
  const structuredData = bookData({
    name: book.displayTitle,
    description: searchText,
    url: new URL(bookPath(locale, book.urlSlug), serverUrl).href,
    imageUrl: images[0]?.url ? new URL(images[0].url, serverUrl).href : null,
    isbn: book.isbn,
    publisher,
    priceInShekels: purchasable && isOnlineOrderingOpen(locale) ? selectPrice(book, 'ILS') : null,
  })
  const imageOf = (position: number, total: number) => dict.book.imageOf(position, total)

  return (
    <BookColorProvider firstColorId={colors[0]?.id ?? null}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: scriptJson(structuredData) }} />
      <div className="page-container book-detail">
        <nav aria-label={dict.book.breadcrumbLabel} className="mb-4 text-sm text-muted-foreground md:mb-8">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link href={cataloguePath(locale)} className="underline-offset-4 hover:text-teal hover:underline">
                {dict.catalogue.title}
              </Link>
            </li>
            <li aria-hidden>
              <ChevronLeft className="size-4 ltr:rotate-180" />
            </li>
            <li>{dict.catalogue.shelf[shelfOf(book)]}</li>
          </ol>
        </nav>

        <div className="grid items-start gap-5 md:grid-cols-[minmax(0,24rem)_minmax(0,1fr)] md:gap-x-12 md:gap-y-7 lg:grid-cols-[minmax(0,28rem)_minmax(0,1fr)] lg:gap-x-16">
          <header className="flex min-w-0 flex-col gap-2 md:col-start-2 md:row-start-1 md:gap-3 md:pt-2">
            <p className="eyebrow">{publisher ?? dict.nav.home}</p>
            <h1 className="type-title max-w-[18ch] wrap-anywhere"><bdi>{book.displayTitle}</bdi></h1>
            {book.subtitle ? <p className="text-xl text-foreground"><bdi>{book.subtitle}</bdi></p> : null}
          </header>
          <div className="book-gallery-column relative mx-auto w-full max-w-72 self-start sm:max-w-sm md:sticky md:top-6 md:col-start-1 md:row-span-2 md:row-start-1 md:max-w-none">
            <BookImageGallery
              book={{ bookLanguage: book.bookLanguage, categorySlug: book.category?.slug }}
              direction={LOCALE_CONFIG[locale].direction}
              images={images}
              colorImages={Object.fromEntries(
                colors.map((color) => [
                  color.id,
                  { images: color.images, thumbnailLabels: color.images.map((_, index) => imageOf(index + 1, color.images.length)) },
                ]),
              )}
              labels={{
                close: dict.book.closeImage,
                images: dict.book.imagesLabel,
                next: dict.gallery.nextImage,
                previous: dict.gallery.previousImage,
                zoom: dict.book.zoomImage,
              }}
              sizes="(min-width: 1024px) 448px, (min-width: 768px) 384px, 320px"
              thumbnailLabels={images.map((_, index) => imageOf(index + 1, images.length))}
              title={book.displayTitle}
            />
            <BookBadges dict={dict} isNew={book.markedNew === true} percentOff={sale?.percentOff ?? null} size="page" />
          </div>

          <div className="flex min-w-0 max-w-2xl flex-col gap-7 md:col-start-2 md:row-start-2">
            {purchasable ? (
              <div className="book-purchase flex flex-col gap-5">
                <PriceTag book={book} dict={dict} locale={locale} className="text-3xl" />
                {colors.length > 0 ? <BookColorPicker colors={colors} label={dict.book.colorLabel} /> : null}
                {isOnlineOrderingOpen(locale) ? (
                  <>
                    <AddToCartButton bookId={book.id} locale={locale} />
                    <ul className="flex flex-col gap-2.5 text-sm text-foreground">
                      <li className="flex items-center gap-3">
                        <Truck aria-hidden className="size-5 shrink-0 text-teal" />
                        {dict.book.homeDelivery}
                      </li>
                      {shippingRules.israel.freeRegisteredMailAbove !== null ? (
                        <li className="flex items-center gap-3">
                          <PackageCheck aria-hidden className="size-5 shrink-0 text-teal" />
                          {dict.book.freeRegisteredMailAbove(formatPrice(shippingRules.israel.freeRegisteredMailAbove, 'ILS', locale))}
                        </li>
                      ) : null}
                      <li className="flex items-center gap-3">
                        <Store aria-hidden className="size-5 shrink-0 text-teal" />
                        {dict.book.freePickup}
                      </li>
                    </ul>
                  </>
                ) : (
                  <OrderingClosedNotice dict={dict} locale={locale} />
                )}
              </div>
            ) : (
              // PriceTag already says a book isn't purchasable in a badge
              // (src/components/storefront/PriceTag.tsx) — this note explains why
              // and what to do, so the price row itself is skipped here.
              <Card size="sm" className="bg-paper-deep">
                <CardContent className="flex flex-col gap-1 text-sm">
                  <p className="font-medium text-foreground">{unavailable.title}</p>
                  <p className="text-muted-foreground">{unavailable.body}</p>
                  <Link
                    href={contactPath(locale)}
                    className="mt-1 inline-flex min-h-12 w-fit items-center font-medium text-teal underline underline-offset-4 hover:text-teal-deep"
                  >
                    {dict.nav.contact}
                  </Link>
                </CardContent>
              </Card>
            )}

            {previewUrl ? (
              <BookPreviewButton
                url={previewUrl}
                labels={{
                  close: dict.book.closeImage,
                  openInTab: dict.book.previewOpenInTab,
                  preview: dict.book.preview,
                  title: dict.book.previewTitle(book.displayTitle),
                }}
              />
            ) : null}

            {courses.map((course) => (
              <BookCourseCallout key={course.id} course={course} dict={dict} />
            ))}

            {recordedSeries.map((series) => (
              <Link key={series.slug} href={recordedSeriesPath(locale, series.slug)} className="text-link">
                <Headphones className="size-4" aria-hidden />
                {dict.recordings.bookListen}
                <span className="font-normal text-muted-foreground" lang={series.language}>
                  ({series.title})
                </span>
              </Link>
            ))}

            {book.description ? (
              <section className="flex flex-col gap-3">
                <h2 className="type-heading">{dict.book.aboutTitle}</h2>
                <RichText content={book.description} />
              </section>
            ) : null}

            <section className="flex flex-col gap-3">
              <h2 className="type-heading">{dict.book.detailsTitle}</h2>
              <dl className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-x-3 text-sm wrap-anywhere [&>dd]:border-b [&>dd]:border-border [&>dd]:py-2.5 [&>dt]:border-b [&>dt]:border-border [&>dt]:py-2.5 [&>dt]:text-muted-foreground">
                {book.category ? (
                  <>
                    <dt>{dict.book.category}</dt>
                    <dd>{book.category.title}</dd>
                  </>
                ) : null}
                <dt>{dict.book.language}</dt>
                <dd>{dict.bookLanguageLabel[book.bookLanguage]}</dd>
                {book.creatorCredit ? (
                  <>
                    <dt>{dict.book.creatorCredit}</dt>
                    <dd>{book.creatorCredit}</dd>
                  </>
                ) : null}
                {publisher ? (
                  <>
                    <dt>{dict.book.publisher}</dt>
                    <dd>{publisher}</dd>
                  </>
                ) : null}
                {book.hebrewYear ? (
                  <>
                    <dt>{dict.book.hebrewYear}</dt>
                    <dd>{book.hebrewYear}</dd>
                  </>
                ) : null}
                {book.publicationPlace ? (
                  <>
                    <dt>{dict.book.publicationPlace}</dt>
                    <dd>{book.publicationPlace}</dd>
                  </>
                ) : null}
                {book.extent ? (
                  <>
                    <dt>{dict.book.extent}</dt>
                    <dd>{book.extent}</dd>
                  </>
                ) : null}
                {book.endorsementCredits ? (
                  <>
                    <dt>{dict.book.endorsementCredits}</dt>
                    <dd>{book.endorsementCredits}</dd>
                  </>
                ) : null}
                {book.isbn ? (
                  <>
                    <dt>{dict.book.isbn}</dt>
                    <dd><bdi dir="ltr">{book.isbn}</bdi></dd>
                  </>
                ) : null}
              </dl>
              <p className="text-sm leading-relaxed text-muted-foreground">{dict.book.shippingNote}</p>
            </section>
          </div>
        </div>

        {relatedBooks.length > 0 ? (
          <section className="mt-16 border-t border-border pt-12 md:mt-24">
            <SectionHeading
              action={
                <Link
                  href={cataloguePath(locale)}
                  className="inline-flex min-h-12 items-center px-1 text-base font-medium text-teal underline underline-offset-4 hover:text-teal-deep"
                >
                  {dict.home.viewAllBooks}
                </Link>
              }
            >
              {dict.book.relatedTitle}
            </SectionHeading>
            <div className="grid grid-cols-2 gap-x-4 gap-y-12 sm:grid-cols-4 sm:gap-x-6 lg:gap-x-8">
              {relatedBooks.map((related) => (
                <ProductCard key={related.id} book={related} dict={dict} locale={locale} />
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </BookColorProvider>
  )
}
