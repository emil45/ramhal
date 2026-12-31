import { NextResponse } from 'next/server'

import { readCart, saveCart } from '@/lib/shop/serverCart'

/** Moves a cart the database still holds into the cookie (`src/lib/shop/legacyCart.ts`). */
export async function POST(): Promise<NextResponse> {
  await saveCart(await readCart())
  return NextResponse.json({ ok: true })
}
