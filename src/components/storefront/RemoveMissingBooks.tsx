'use client'

import { useEffect } from 'react'

import { removeFromCart } from '@/lib/shop/cartRequests'

import type { CartItemKey } from '@/lib/shop/cartItems'

/**
 * Takes books that no longer exist out of the cart, or the header would go on counting them. A page cannot write
 * the cart's cookie while it is rendered, so this asks for it once the page is open.
 */
export function RemoveMissingBooks({ missing }: { missing: CartItemKey[] }) {
  useEffect(() => {
    for (const item of missing) void removeFromCart(item)
  }, [missing])

  return null
}
