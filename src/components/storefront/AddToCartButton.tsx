'use client'

import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'

import { useSelectedColorId } from '@/components/storefront/BookColorContext'
import { Button } from '@/components/ui/button'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { clampCopies, MAX_COPIES_PER_LINE } from '@/lib/shop/cartItems'
import { addToCart } from '@/lib/shop/cartRequests'
import { getDictionary } from '@/app/(frontend)/dictionary'

import type { Locale } from '@/lib/locale/locale'

export function AddToCartButton({ bookId, locale }: { bookId: number; locale: Locale }) {
  // See CatalogueClient's comment: dict holds functions, which can't cross
  // the server→client prop boundary, so it's computed here instead of
  // passed down.
  const dict = getDictionary(locale)
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [added, setAdded] = useState(false)
  // Shipping tiers count items, so buying several copies at once should be
  // one action, not N clicks.
  const [quantity, setQuantity] = useState(1)
  const colorId = useSelectedColorId()

  return (
    <div className="grid grid-cols-[5rem_minmax(0,1fr)] items-end gap-3 sm:grid-cols-[6rem_minmax(0,1fr)] sm:gap-4">
      <Field className="w-full">
        <FieldLabel htmlFor={`quantity-${bookId}`}>{dict.cart.quantity}</FieldLabel>
        <Input
          id={`quantity-${bookId}`}
          type="number"
          min={1}
          max={MAX_COPIES_PER_LINE}
          value={quantity}
          disabled={isPending}
          onChange={(event) => setQuantity(clampCopies(event.currentTarget.valueAsNumber))}
        />
      </Field>
      <Button
        size="lg"
        className="h-auto min-h-14 w-full min-w-0 px-3 py-2 text-center leading-tight whitespace-normal xl:px-7"
        disabled={isPending}
        onClick={() => {
          startTransition(async () => {
            if (await addToCart({ bookId, colorId, quantity }, locale)) {
              setAdded(true)
              router.refresh()
              setTimeout(() => setAdded(false), 2000)
            }
          })
        }}
      >
        {isPending ? dict.book.adding : added ? dict.book.added : dict.book.addToCart}
      </Button>
    </div>
  )
}
