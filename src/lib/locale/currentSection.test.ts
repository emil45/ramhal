import { describe, expect, it } from 'vitest'

import { isCurrentSection } from '@/lib/locale/currentSection'

const books = { href: '/ספרים', alsoActiveUnder: ['/ספר'] }

describe('isCurrentSection', () => {
  it('marks the page a link opens, and the pages beneath it', () => {
    expect(isCurrentSection('/fr/recordings', { href: '/fr/recordings' })).toBe(true)
    expect(isCurrentSection('/fr/recordings/series/zohar', { href: '/fr/recordings' })).toBe(true)
  })

  it('marks a section for the other addresses that belong to it', () => {
    expect(isCurrentSection('/ספר/mesilat-yesharim', books)).toBe(true)
  })

  it('recognises a percent-encoded Hebrew address', () => {
    expect(isCurrentSection(encodeURI('/ספרים'), books)).toBe(true)
  })

  it('does not mistake a longer name for the section', () => {
    expect(isCurrentSection('/ramhal-archive', { href: '/ramhal' })).toBe(false)
  })
})
