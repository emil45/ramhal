import { describe, expect, it } from 'vitest'

import { posterDepth } from '@/lib/content/posterDepth'

describe('posterDepth', () => {
  it('draws the poster in the middle at full size and strength', () => {
    expect(posterDepth(0)).toEqual({ scale: 1, opacity: 1 })
  })

  it('draws a neighbour one poster away smaller and fainter', () => {
    const { scale, opacity } = posterDepth(1)
    expect(scale).toBeCloseTo(0.86)
    expect(opacity).toBeCloseTo(0.45)
  })

  it('recedes the same on either side', () => {
    expect(posterDepth(-0.5)).toEqual(posterDepth(0.5))
  })

  it('recedes halfway at half a poster away', () => {
    const { scale, opacity } = posterDepth(0.5)
    expect(scale).toBeCloseTo(0.93)
    expect(opacity).toBeCloseTo(0.725)
  })

  it('goes no further than a neighbour for posters further off', () => {
    expect(posterDepth(3)).toEqual(posterDepth(1))
  })
})
