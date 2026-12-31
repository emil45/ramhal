import { HeartHandshake, House } from 'lucide-react'
import Link from 'next/link'

import { CartLink } from '@/components/storefront/CartLink'
import { LocaleSwitcher } from '@/components/storefront/LocaleSwitcher'
import { MobileNav } from '@/components/storefront/MobileNav'
import { NavLinks } from '@/components/storefront/NavLinks'
import { SiteLogoImage } from '@/components/storefront/SiteLogoImage'
import { buttonVariants } from '@/components/ui/button'
import { DEFAULT_LOGO_SIZE } from '@/lib/content/logoSize'
import { getSiteHeader } from '@/lib/content/siteHeaderData'
import {
  BOOK_SEGMENT,
  cataloguePath,
  contactPath,
  coursesPath,
  donatePath,
  localePath,
  questionsPath,
  recordingsPath,
} from '@/lib/locale/routes'
import { cn } from '@/lib/utils'

import type { Dictionary } from '@/app/(frontend)/dictionary'
import type { NavLink } from '@/components/storefront/NavLinks'
import type { LogoSize } from '@/lib/content/logoSize'
import type { Locale } from '@/lib/locale/locale'

// A larger logo needs its own room above and below. The greatest widths are for
// a wide logo, which would otherwise push the menu out of the header.
const LOGO_SIZE_CLASSES: Record<LogoSize, { bar: string; image: string }> = {
  regular: {
    bar: '',
    image: 'h-14 max-w-20 min-[380px]:h-16 sm:h-[4.5rem] sm:max-w-32 xl:h-24 xl:max-w-40',
  },
  large: {
    bar: 'py-2',
    image: 'h-16 max-w-24 min-[380px]:h-20 sm:h-[5.5rem] sm:max-w-40 xl:h-30 xl:max-w-50',
  },
  largest: {
    bar: 'py-2',
    image: 'h-[4.5rem] max-w-28 min-[380px]:h-24 sm:h-28 sm:max-w-48 xl:h-36 xl:max-w-60',
  },
}

const KNOWN_LOGO_CLASSES = {
  brand: 'shrink-0',
  image: 'shrink-0',
  name: 'whitespace-nowrap',
  // The site's own French names need this much on one line, a little more
  // than the page's column leaves them on a 1280px screen.
  menu: 'min-w-[40.5rem]',
}

// With any other logo or size, the institute's name gives up the width on a
// phone by going onto two lines, and the menu does so on a laptop.
const OTHER_LOGO_CLASSES = {
  brand: 'min-w-0 xl:shrink-0',
  image: 'min-w-0 xl:shrink-0',
  name: 'xl:whitespace-nowrap',
  menu: 'min-w-0',
}

export async function Header({ dict, locale }: { dict: Dictionary; locale: Locale }) {
  const { logo, logoSize, menuNames } = await getSiteHeader(locale)
  const sizeClasses = LOGO_SIZE_CLASSES[logoSize]
  const fitClasses = logo.isUploaded || logoSize !== DEFAULT_LOGO_SIZE ? OTHER_LOGO_CLASSES : KNOWN_LOGO_CLASSES
  const links: NavLink[] = [
    {
      href: cataloguePath(locale),
      label: menuNames.catalogue,
      alsoActiveUnder: [localePath(locale, `/${BOOK_SEGMENT[locale]}`)],
    },
    { href: coursesPath(locale), label: menuNames.courses },
    { href: recordingsPath(locale), label: menuNames.recordings },
    { href: questionsPath(locale), label: menuNames.questions },
    { href: localePath(locale, '/beit-ramhal'), label: menuNames.beitRamhal },
    { href: localePath(locale, '/ramhal'), label: menuNames.ramhal },
    { href: localePath(locale, '/rabbi-chriqui'), label: menuNames.chriqui },
  ]

  return (
    <header className="site-header">
      <div
        className={cn(
          'page-container flex min-h-20 items-center justify-between gap-1 sm:gap-4 xl:min-h-28 xl:gap-7 ltr:xl:gap-3',
          sizeClasses.bar,
        )}
      >
        <div className="flex flex-1 items-center xl:hidden">
          <MobileNav
            closeLabel={dict.nav.closeMenu}
            current={locale}
            links={[
              ...links,
              { href: donatePath(locale), label: menuNames.donate },
              { href: contactPath(locale), label: menuNames.contact },
            ]}
            menuLabel={dict.nav.menu}
            languageLabel={dict.nav.siteLanguage}
          />
          <Link
            href={localePath(locale, '/')}
            aria-label={dict.nav.homePage}
            className={buttonVariants({ variant: 'ghost', size: 'icon' })}
          >
            <House className="size-6" aria-hidden />
          </Link>
        </div>
        <Link href={localePath(locale, '/')} className={cn('flex items-center gap-2 sm:gap-3', fitClasses.brand)}>
          <SiteLogoImage logo={logo} className={cn(fitClasses.image, sizeClasses.image)} priority />
          <span className="flex flex-col items-start">
            <span
              className={cn(
                'text-lg leading-tight min-[380px]:text-xl sm:text-2xl font-medium text-teal-deep xl:text-[1.8rem] ltr:xl:text-2xl',
                fitClasses.name,
              )}
            >
              {dict.nav.home}
            </span>
            <span className="hidden text-xs leading-relaxed text-muted-foreground xl:block">
              {dict.home.brandLine}
            </span>
          </span>
        </Link>

        <nav aria-label={dict.nav.menu} className={cn('hidden flex-1 xl:block', fitClasses.menu)}>
          <NavLinks links={links} />
        </nav>

        <div className="flex flex-1 items-center justify-end gap-1 xl:flex-none xl:gap-2">
          <div className="hidden xl:block">
            <LocaleSwitcher current={locale} label={dict.nav.siteLanguage} />
          </div>
          <CartLink href={localePath(locale, '/cart')} locale={locale} />
          <Link
            href={donatePath(locale)}
            className={cn(
              buttonVariants({ variant: 'outline' }),
              // The width of its longest name so far, French; a longer one takes more lines.
              'hidden h-auto min-h-12 max-w-38 border-teal/25 bg-transparent px-4 py-1 text-center leading-tight whitespace-normal xl:inline-flex',
            )}
          >
            <HeartHandshake aria-hidden className="size-4" />
            {menuNames.donate}
          </Link>
        </div>
      </div>
    </header>
  )
}
