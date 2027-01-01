import { describe, expect, it } from 'vitest'

import { bookSearchText } from '@/lib/books/bookSearchText'

const undescribed = {
  title: 'אדיר במרום',
  description: null,
  facts: ['שפת החיבור: עברית', 'הוצאה: מכון רמח״ל'],
  tagline: 'מכון רמח״ל מפרסם את כתבי הרמח״ל.',
}

describe('bookSearchText', () => {
  it('is the book’s own description when there is one', () => {
    expect(bookSearchText({ ...undescribed, description: 'ביאור על האדרא.' })).toBe('ביאור על האדרא.')
  })

  it('introduces an undescribed book by its name and facts', () => {
    expect(bookSearchText(undescribed)).toBe(
      'אדיר במרום · שפת החיבור: עברית · הוצאה: מכון רמח״ל. מכון רמח״ל מפרסם את כתבי הרמח״ל.',
    )
  })

  it('adds the subtitle, and leaves out one an editor cleared', () => {
    expect(bookSearchText({ ...undescribed, subtitle: 'על האדרא' })).toContain('אדיר במרום · על האדרא · שפת')
    expect(bookSearchText({ ...undescribed, subtitle: '' })).toBe(bookSearchText(undescribed))
  })
})
