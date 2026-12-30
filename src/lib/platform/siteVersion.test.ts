import { describe, expect, it } from 'vitest'

import { wasPublishedSince } from './siteVersion'

describe('wasPublishedSince', () => {
  it('is true once the site answers with another version', () => {
    expect(wasPublishedSince('first', 'second')).toBe(true)
  })

  it('is false while the version is the same', () => {
    expect(wasPublishedSince('first', 'first')).toBe(false)
  })

  it('is false when the answer does not say', () => {
    expect(wasPublishedSince('first', null)).toBe(false)
    expect(wasPublishedSince(undefined, 'second')).toBe(false)
  })
})
