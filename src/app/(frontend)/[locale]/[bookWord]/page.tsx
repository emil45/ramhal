import { notFound } from 'next/navigation'

import { getDictionary } from '@/app/(frontend)/dictionary'
import { CatalogueClient } from '@/components/storefront/CatalogueClient'
import { sortCatalogue } from '@/lib/books/availability'
import { getCatalogueBooks } from '@/lib/books/booksData'
import { isLocale, LOCALE_CONFIG, LOCALES } from '@/lib/locale/locale'
import { pageAddresses } from '@/lib/locale/pageAddresses'
import { CATALOGUE_SEGMENT, cataloguePath } from '@/lib/locale/routes'

import type { Metadata } from 'next'

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale, bookWord: CATALOGUE_SEGMENT[locale] }))
}

export async function generateMetadata({ params }: PageProps<'/[locale]/[bookWord]'>): Promise<Metadata> {
  const { locale, bookWord } = await params
  if (!isLocale(locale) || decodeURIComponent(bookWord) !== CATALOGUE_SEGMENT[locale]) return {}

  const dict = getDictionary(locale)
  return {
    title: dict.catalogue.title,
    description: dict.catalogue.intro,
    alternates: pageAddresses(locale, cataloguePath),
  }
}

export default async function CataloguePage({ params }: PageProps<'/[locale]/[bookWord]'>) {
  const rawParams = await params
  const locale = rawParams.locale
  // Next does not decode a non-ASCII dynamic segment — see the identical
  // comment on the book-page route, which this mirrors.
  const bookWord = decodeURIComponent(rawParams.bookWord)
  if (!isLocale(locale) || bookWord !== CATALOGUE_SEGMENT[locale]) notFound()

  const { currency } = LOCALE_CONFIG[locale]
  const books = await getCatalogueBooks(locale)
  // Purchasable-in-this-currency books lead; one without a price in this
  // currency still shows — see sortCatalogue's own comment.
  const sorted = sortCatalogue(books, currency)

  return <CatalogueClient books={sorted} locale={locale} />
}
