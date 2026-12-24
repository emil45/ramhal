'use client'

import { Pause, Play } from 'lucide-react'
import { useRef, useState } from 'react'

import { Button } from '@/components/ui/button'
import { useDirection } from '@/components/ui/direction'
import { Tabs } from '@/components/ui/tabs'
import { swipeStep } from '@/lib/content/swipeStep'

import type { AnimationEvent, ReactNode, TouchEvent } from 'react'

// The keyframes in globals.css that draw the chosen item's time running out.
const TIMER_ANIMATION = 'news-timer'

type NewsShowcaseTabsProps = {
  children: ReactNode
  pauseLabel: string
  playLabel: string
  // The items' tab values, in the order they are shown.
  values: string[]
}

/** Remembers which news item is on the stage, and moves to the next one when
 * its time is up. The clock is the CSS line that shows it, so whatever holds
 * the line still (a pointer over the words, a hidden browser tab) holds the
 * item too, and a visitor who asked for reduced motion has no clock at all.
 * Choosing an item, by tab or by swipe, stops it for good. */
export function NewsShowcaseTabs({ children, pauseLabel, playLabel, values }: NewsShowcaseTabsProps) {
  const [selected, setSelected] = useState(values[0])
  const [isPlaying, setIsPlaying] = useState(values.length > 1)
  const touchStart = useRef<{ x: number; y: number } | null>(null)
  const direction = useDirection()

  const choose = (value: string) => {
    setSelected(value)
    setIsPlaying(false)
  }
  const onAnimationEnd = ({ animationName }: AnimationEvent) => {
    if (animationName !== TIMER_ANIMATION) return
    setSelected(values[(values.indexOf(selected) + 1) % values.length])
  }
  const onTouchStart = ({ touches }: TouchEvent) => {
    touchStart.current = touches.length === 1 ? { x: touches[0].clientX, y: touches[0].clientY } : null
  }
  const onTouchEnd = ({ changedTouches }: TouchEvent) => {
    if (!touchStart.current) return
    const x = changedTouches[0].clientX - touchStart.current.x
    const y = changedTouches[0].clientY - touchStart.current.y
    touchStart.current = null
    const neighbour = values[values.indexOf(selected) + swipeStep({ x, y, direction })]
    if (neighbour && neighbour !== selected) choose(neighbour)
  }

  return (
    <Tabs
      className="news-stage"
      data-playing={isPlaying || undefined}
      value={selected}
      onValueChange={choose}
      onAnimationEnd={onAnimationEnd}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {values.length > 1 ? (
        <Button
          variant="ghost"
          size="icon-sm"
          className="news-pause"
          aria-label={isPlaying ? pauseLabel : playLabel}
          onClick={() => setIsPlaying(!isPlaying)}
        >
          {isPlaying ? <Pause aria-hidden /> : <Play aria-hidden />}
        </Button>
      ) : null}
      {children}
    </Tabs>
  )
}
