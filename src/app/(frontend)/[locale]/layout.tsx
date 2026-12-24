import { IBM_Plex_Sans_Hebrew, Noto_Serif_Hebrew } from 'next/font/google'
import { notFound } from 'next/navigation'

import { Footer } from '@/components/storefront/Footer'
import { Header } from '@/components/storefront/Header'
import { DirectionProvider } from '@/components/ui/direction'
import { getDictionary } from '@/app/(frontend)/dictionary'
import { isLocale, LOCALE_CONFIG, LOCALES } from '@/lib/locale/locale'

import '@/app/(frontend)/globals.css'

const ibmPlexSansHebrew = IBM_Plex_Sans_Hebrew({
  subsets: ['hebrew', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
})
const notoSerifHebrew = Noto_Serif_Hebrew({ subsets: ['hebrew', 'latin'], variable: '--font-serif' })

// A page is rebuilt only when an editor saves content, never on a timer:
// revalidateStorefront (src/collections/hooks/revalidateStorefront.ts) marks
// every page stale on each save. Stated once here for
// every page under this layout.
export const revalidate = false

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }))
}

export default async function LocaleLayout({ children, params }: LayoutProps<'/[locale]'>) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()

  const dict = getDictionary(locale)
  const { direction } = LOCALE_CONFIG[locale]

  return (
    <html lang={locale} dir={direction} className={`${ibmPlexSansHebrew.variable} ${notoSerifHebrew.variable} h-full`}>
      <body className="storefront flex min-h-full flex-col bg-background text-foreground">
        {/* Base UI's popups (the mobile nav sheet) place themselves from this,
            not from the document's dir attribute. */}
        <DirectionProvider direction={direction}>
          <a
            href="#main-content"
            className="sr-only z-[60] rounded-md bg-teal px-5 py-3 text-base font-medium text-primary-foreground focus:not-sr-only focus:absolute focus:start-4 focus:top-4"
          >
            {dict.nav.skipToContent}
          </a>
          <Header dict={dict} locale={locale} />
          <main id="main-content" className="flex-1">{children}</main>
          <Footer dict={dict} locale={locale} />
        </DirectionProvider>
      </body>
    </html>
  )
}
