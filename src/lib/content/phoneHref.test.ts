import { describe, expect, it } from 'vitest'

import { phoneHref } from '@/lib/content/phoneHref'

describe('phoneHref', () => {
  it.each([
    ['054-685-0857', 'tel:0546850857'],
    ['+972-2-653-5101', 'tel:+97226535101'],
    ['(02) 653 5101', 'tel:026535101'],
  ])('dials %s without its punctuation', (phone, href) => {
    expect(phoneHref(phone)).toBe(href)
  })
})
