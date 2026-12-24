import { describe, expect, it } from 'vitest'

import { swipeStep } from '@/lib/content/swipeStep'

describe('swipeStep', () => {
  it('goes to the next item when a Hebrew page is pulled to the right', () => {
    expect(swipeStep({ x: 90, y: 5, direction: 'rtl' })).toBe(1)
    expect(swipeStep({ x: -90, y: 5, direction: 'rtl' })).toBe(-1)
  })

  it('goes to the next item when an English page is pulled to the left', () => {
    expect(swipeStep({ x: -90, y: 5, direction: 'ltr' })).toBe(1)
    expect(swipeStep({ x: 90, y: 5, direction: 'ltr' })).toBe(-1)
  })

  it('ignores a tap and a vertical scroll', () => {
    expect(swipeStep({ x: 10, y: 0, direction: 'rtl' })).toBe(0)
    expect(swipeStep({ x: 60, y: 200, direction: 'rtl' })).toBe(0)
  })
})
