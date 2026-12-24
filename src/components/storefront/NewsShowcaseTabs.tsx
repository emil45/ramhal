'use client'

import { useRef, useState } from 'react'

import { useDirection } from '@/components/ui/direction'
import { Tabs } from '@/components/ui/tabs'
import { swipeStep } from '@/lib/content/swipeStep'

import type { ReactNode, TouchEvent } from 'react'

type NewsShowcaseTabsProps = {
  children: ReactNode
  // The items' tab values, in the order they are shown.
  values: string[]
}

/** Remembers which news item is on the stage. The tabs choose it on any
 * screen; on a touch screen a swipe steps to its neighbour as well. */
export function NewsShowcaseTabs({ children, values }: NewsShowcaseTabsProps) {
  const [selected, setSelected] = useState(values[0])
  const touchStart = useRef<{ x: number; y: number } | null>(null)
  const direction = useDirection()

  const onTouchStart = ({ touches }: TouchEvent) => {
    touchStart.current = touches.length === 1 ? { x: touches[0].clientX, y: touches[0].clientY } : null
  }
  const onTouchEnd = ({ changedTouches }: TouchEvent) => {
    if (!touchStart.current) return
    const x = changedTouches[0].clientX - touchStart.current.x
    const y = changedTouches[0].clientY - touchStart.current.y
    touchStart.current = null
    const neighbour = values[values.indexOf(selected) + swipeStep({ x, y, direction })]
    if (neighbour) setSelected(neighbour)
  }

  return (
    <Tabs
      className="news-stage"
      value={selected}
      onValueChange={setSelected}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {children}
    </Tabs>
  )
}
