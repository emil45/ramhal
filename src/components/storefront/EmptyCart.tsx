import { ShoppingBag } from 'lucide-react'
import Link from 'next/link'

import { SectionHeading } from '@/components/storefront/SectionHeading'
import { buttonVariants } from '@/components/ui/button'
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { cataloguePath } from '@/lib/locale/routes'

import type { Dictionary } from '@/app/(frontend)/dictionary'
import type { Locale } from '@/lib/locale/locale'

export function EmptyCart({ dict, locale }: { dict: Dictionary; locale: Locale }) {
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
