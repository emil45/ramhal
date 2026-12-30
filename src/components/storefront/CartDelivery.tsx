'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useTransition } from 'react'

import { Field, FieldLabel } from '@/components/ui/field'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'

type Choice = { value: string; label: string }

type CartDeliveryProps = {
  countries: { label: string; choices: Choice[]; chosen: string }
  methods: { label: string; choices: Choice[]; chosen: string }
}

/**
 * Where the order is going and how, asked in the cart so the shipping shown
 * there is the real price and not a guess. The choice lives in the address,
 * which the server prices from and the checkout link passes on. A question
 * with only one answer is not asked.
 */
export function CartDelivery({ countries, methods }: CartDeliveryProps) {
  const router = useRouter()
  const pathname = usePathname()
  const [isPending, startTransition] = useTransition()

  const choose = (country: string, delivery: string) => {
    startTransition(() => router.replace(`${pathname}?${new URLSearchParams({ country, delivery })}`, { scroll: false }))
  }

  return (
    <>
      {countries.choices.length > 1 && (
        <ChoiceField id="cart-country" {...countries} disabled={isPending} onChoose={(country) => choose(country, methods.chosen)} />
      )}
      {methods.choices.length > 1 && (
        <ChoiceField id="cart-delivery" {...methods} disabled={isPending} onChoose={(method) => choose(countries.chosen, method)} />
      )}
    </>
  )
}

type ChoiceFieldProps = { id: string; label: string; choices: Choice[]; chosen: string; disabled: boolean; onChoose: (value: string) => void }

function ChoiceField({ id, label, choices, chosen, disabled, onChoose }: ChoiceFieldProps) {
  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <NativeSelect id={id} value={chosen} disabled={disabled} onChange={(event) => onChoose(event.currentTarget.value)} className="w-full">
        {choices.map((choice) => (
          <NativeSelectOption key={choice.value} value={choice.value}>
            {choice.label}
          </NativeSelectOption>
        ))}
      </NativeSelect>
    </Field>
  )
}
