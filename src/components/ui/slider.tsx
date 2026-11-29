"use client"

import { Slider as SliderPrimitive } from "@base-ui/react/slider"
import { cn } from "cn"

function Slider({
  className,
  thumbLabel,
  getAriaValueText,
  ...props
}: SliderPrimitive.Root.Props<number> & {
  thumbLabel: string
  getAriaValueText?: (formattedValue: string, value: number, index: number) => string
}) {
  return (
    <SliderPrimitive.Root data-slot="slider" className={cn("relative w-full touch-none select-none", className)} {...props}>
      <SliderPrimitive.Control className="flex h-6 w-full items-center">
        <SliderPrimitive.Track className="relative h-1 w-full rounded-full bg-[color-mix(in_oklch,var(--gold)_30%,var(--paper))]">
          <SliderPrimitive.Indicator className="rounded-full bg-teal" />
          <SliderPrimitive.Thumb
            aria-label={thumbLabel}
            getAriaValueText={getAriaValueText}
            className="size-4 rounded-full border-2 border-paper bg-teal outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          />
        </SliderPrimitive.Track>
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  )
}

export { Slider }
