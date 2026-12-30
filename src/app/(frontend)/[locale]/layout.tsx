import { IBM_Plex_Sans_Hebrew } from 'next/font/google'
import { notFound } from 'next/navigation'

import { Footer } from '@/components/storefront/Footer'
import { Header } from '@/components/storefront/Header'
import { NewSiteNotice } from '@/components/storefront/NewSiteNotice'
import { DirectionProvider } from '@/components/ui/direction'
import { getDictionary } from '@/app/(frontend)/dictionary'
import { shareCard } from '@/app/(frontend)/shareCard'
import { HIDE_CLOSED_NEW_SITE_NOTICE } from '@/lib/content/newSiteNotice'
import { getContactDetails } from '@/lib/content/siteSettingsData'
import { isLocale, LOCALE_CONFIG, LOCALES } from '@/lib/locale/locale'
import { readServerUrl } from '@/lib/platform/serverUrl'

import type { Metadata } from 'next'

import '@/app/(frontend)/globals.css'

const ibmPlexSansHebrew = IBM_Plex_Sans_Hebrew({
  subsets: ['hebrew', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
})

// A page is rebuilt only when an editor saves content, never on a timer:
// revalidateStorefront (src/collections/hooks/revalidateStorefront.ts) marks
// every page stale on each save. Stated once here for
// every page under this layout.
export const revalidate = false

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }))
}

/** What every page says about itself in a browser tab, a search result and a shared link, unless it says otherwise. */
export async function generateMetadata({ params }: LayoutProps<'/[locale]'>): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}

  const dict = getDictionary(locale)
  return {
    metadataBase: new URL(readServerUrl()),
    title: { default: `${dict.nav.home} | ${dict.home.brandLine}`, template: `%s | ${dict.nav.home}` },
    description: dict.home.tagline,
    openGraph: shareCard(locale, null),
  }
}

export default async function LocaleLayout({ children, params }: LayoutProps<'/[locale]'>) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()

  const dict = getDictionary(locale)
  const { direction } = LOCALE_CONFIG[locale]
  const { email } = await getContactDetails(locale)

  return (
    // The script below marks this element before React takes over the page.
    <html suppressHydrationWarning lang={locale} dir={direction} className={`${ibmPlexSansHebrew.variable} h-full`}>
      <body className="storefront flex min-h-full flex-col bg-background text-foreground">
        <script dangerouslySetInnerHTML={{ __html: HIDE_CLOSED_NEW_SITE_NOTICE }} />
        {/* Base UI's popups (the mobile nav sheet) place themselves from this,
            not from the document's dir attribute. */}
        <DirectionProvider direction={direction}>
          <a
            href="#main-content"
            className="sr-only z-[60] rounded-md bg-teal px-5 py-3 text-base font-medium text-primary-foreground focus:not-sr-only focus:absolute focus:start-4 focus:top-4"
          >
            {dict.nav.skipToContent}
          </a>
          {email ? (
            <NewSiteNotice
              closeLabel={dict.newSiteNotice.close}
              contactAction={dict.newSiteNotice.contactAction}
              email={email}
              emailSubject={dict.newSiteNotice.emailSubject}
              message={dict.newSiteNotice.message}
            />
          ) : null}
          <Header dict={dict} locale={locale} />
          <main id="main-content" className="flex-1">{children}</main>
          <Footer dict={dict} locale={locale} />
        </DirectionProvider>
      </body>
    </html>
  )
}
