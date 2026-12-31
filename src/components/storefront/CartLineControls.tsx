'use client'

import { Trash2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useTransition } from 'react'

import { getDictionary } from '@/app/(frontend)/dictionary'
import { Button } from '@/components/ui/button'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { clampCopies, MAX_COPIES_PER_LINE } from '@/lib/shop/cartItems'
import { removeFromCart, updateCartQuantity } from '@/lib/shop/cartRequests'

import type { Locale } from '@/lib/locale/locale'

export function CartLineControls({ bookId, colorId, locale, quantity }: { bookId: number; colorId: string | null; locale: Locale; quantity: number }) {
  // See CatalogueClient's comment: dict holds functions, which can't cross
  // the server→client prop boundary, so it's computed here instead of
  // passed down.
  const dict = getDictionary(locale)
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const line = { bookId, colorId }
  const quantityInputId = `cart-quantity-${bookId}-${colorId ?? 'plain'}`

  return (
    <div className="flex flex-wrap items-end gap-4">
      <Field orientation="horizontal" className="w-auto items-center">
        <FieldLabel htmlFor={quantityInputId}>{dict.cart.quantity}</FieldLabel>
        <Input
          id={quantityInputId}
          type="number"
          min={1}
          max={MAX_COPIES_PER_LINE}
          defaultValue={quantity}
          disabled={isPending}
          className="w-24"
          onBlur={(event) => {
            const next = clampCopies(event.currentTarget.valueAsNumber)
            startTransition(async () => {
              await updateCartQuantity({ ...line, quantity: next })
              router.refresh()
            })
          }}
        />
      </Field>
      <Button
        variant="ghost"
        disabled={isPending}
        onClick={() => {
          startTransition(async () => {
            await removeFromCart(line)
            router.refresh()
          })
        }}
        className="text-foreground hover:text-destructive"
      >
        <Trash2 aria-hidden />
        {dict.cart.remove}
      </Button>
    </div>
  )
}
