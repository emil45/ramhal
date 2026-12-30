'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useTransition } from 'react'

import { Field, FieldLabel } from '@/components/ui/field'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'

import type { DestinationCountry } from '@/lib/shop/destinationData'

/**
 * Where the order is going, asked in the cart so the shipping shown there is
 * the real price and not a guess. The choice lives in the address, which the
 * server prices from and the checkout link passes on.
 */
export function CartDestination({ countries, countryCode, label }: { countries: DestinationCountry[]; countryCode: string; label: string }) {
  const router = useRouter()
  const pathname = usePathname()
  const [isPending, startTransition] = useTransition()

  return (
    <Field>
      <FieldLabel htmlFor="cart-country">{label}</FieldLabel>
      <NativeSelect
        id="cart-country"
        value={countryCode}
        disabled={isPending}
        onChange={(event) => {
          const chosen = event.currentTarget.value
          startTransition(() => router.replace(`${pathname}?country=${chosen}`, { scroll: false }))
        }}
        className="w-full"
      >
        {countries.map((country) => (
          <NativeSelectOption key={country.code} value={country.code}>
            {country.name}
          </NativeSelectOption>
        ))}
      </NativeSelect>
    </Field>
  )
}
