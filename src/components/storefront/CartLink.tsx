'use client'

import { ShoppingBag } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useSyncExternalStore } from 'react'

import { getDictionary } from '@/app/(frontend)/dictionary'
import { Badge } from '@/components/ui/badge'
import { buttonVariants } from '@/components/ui/button'
import { countCartCopies } from '@/lib/shop/cartCookie'
import { onCartChange } from '@/lib/shop/cartEvents'
import { carryOverLegacyCart } from '@/lib/shop/cartRequests'
import { hasLegacyCart } from '@/lib/shop/legacyCart'
import { cn } from '@/lib/utils'

import type { Locale } from '@/lib/locale/locale'

const readCount = () => countCartCopies(document.cookie)
const emptyCount = () => 0

/**
 * The count is read from the cart's cookie in the browser, not while rendering
 * the header: the stored pages are the same for every visitor.
 */
export function CartLink({ href, locale }: { href: string; locale: Locale }) {
  // See CatalogueClient's comment: dict holds functions, which can't cross
  // the server→client prop boundary, so it's computed here instead of
  // passed down.
  const dict = getDictionary(locale)
  const count = useSyncExternalStore(onCartChange, readCount, emptyCount)

  useEffect(() => {
    if (hasLegacyCart(document.cookie)) void carryOverLegacyCart()
  }, [])

  return (
    <Link
      href={href}
      aria-label={dict.nav.cartLabel(count)}
      className={cn(buttonVariants({ variant: 'ghost', size: 'icon' }), 'relative')}
    >
      <ShoppingBag className="size-6" aria-hidden />
      {count > 0 ? (
        <Badge className="absolute -top-0.5 -end-0.5 h-6 min-w-6 rounded-full bg-gold px-1.5 text-sm font-bold text-foreground">{count}</Badge>
      ) : null}
    </Link>
  )
}
