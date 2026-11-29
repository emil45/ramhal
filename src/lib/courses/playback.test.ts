import { describe, expect, it } from 'vitest'

import { nextPlaybackRate, resumePosition, skipTo } from './playback'

describe('the speed button', () => {
  it('steps up through the speeds', () => {
    expect(nextPlaybackRate(1)).toBe(1.25)
    expect(nextPlaybackRate(1.75)).toBe(2)
  })

  it('goes back to normal speed after the fastest', () => {
    expect(nextPlaybackRate(2)).toBe(1)
  })

  it('returns to normal speed from a speed it does not offer', () => {
    expect(nextPlaybackRate(0.8)).toBe(1)
  })
})

describe('resuming a lesson', () => {
  it('returns to where the listener stopped', () => {
    expect(resumePosition(1200, 3600)).toBe(1200)
  })

  it('starts from the beginning when the listener had barely started', () => {
    expect(resumePosition(12, 3600)).toBe(0)
  })

  it('starts from the beginning when the listener had all but finished', () => {
    expect(resumePosition(3590, 3600)).toBe(0)
  })

  it('starts from the beginning when nothing is remembered or the length is unknown', () => {
    expect(resumePosition(null, 3600)).toBe(0)
    expect(resumePosition(1200, Number.NaN)).toBe(0)
  })
})

describe('skipping', () => {
  it('moves by the given amount', () => {
    expect(skipTo(100, 15, 3600)).toBe(115)
    expect(skipTo(100, -15, 3600)).toBe(85)
  })

  it('stops at the start and the end of the lesson', () => {
    expect(skipTo(5, -15, 3600)).toBe(0)
    expect(skipTo(3595, 15, 3600)).toBe(3600)
  })

  it('still skips forward before the length is known', () => {
    expect(skipTo(100, 15, Number.NaN)).toBe(115)
  })
})
