'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { isCurrentSection } from '@/lib/locale/currentSection'
import { cn } from '@/lib/utils'

import type { SectionLink } from '@/lib/locale/currentSection'

export type NavLink = SectionLink & { label: string }

export function NavLinks({ links }: { links: NavLink[] }) {
  const pathname = usePathname()

  return (
    // Inline rather than flex, so that names too long for one line are shared
    // evenly between two.
    <ul className="-mx-0.75 text-center text-balance ltr:-mx-0.5 ltr:max-[1365px]:-mx-px">
      {links.map((link) => (
        <li key={link.href} className="mx-0.75 inline-block align-top ltr:mx-0.5 ltr:max-[1365px]:mx-px">
          <Link
            href={link.href}
            aria-current={isCurrentSection(pathname, link) ? 'page' : undefined}
            className={cn(
              'relative flex h-11 items-center rounded-md whitespace-nowrap px-2.5 text-sm font-medium text-teal-deep transition-colors',
              // French and English labels are longer than Hebrew ones and
              // must share the header with the wordmark at every width: the
              // page container stops growing at 1360px.
              'ltr:px-1.5 ltr:text-[0.9375rem] ltr:after:inset-x-1.5 ltr:max-[1365px]:px-1 ltr:max-[1365px]:after:inset-x-1',
              // The line is there before any hover: a touch screen has none,
              // and bare words do not look like something to press.
              'after:absolute after:inset-x-2.5 after:bottom-1 after:h-px after:bg-gold/60 after:transition-colors',
              'hover:bg-study-paper hover:after:bg-gold focus-visible:bg-study-paper',
              'aria-[current=page]:bg-study-paper aria-[current=page]:after:h-[3px] aria-[current=page]:after:bg-gold',
            )}
          >
            {link.label}
          </Link>
        </li>
      ))}
    </ul>
  )
}
