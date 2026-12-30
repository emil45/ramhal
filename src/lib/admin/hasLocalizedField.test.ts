import { describe, expect, it } from 'vitest'

import { hasLocalizedField } from '@/lib/admin/hasLocalizedField'

describe('hasLocalizedField', () => {
  it('finds a localized field inside tabs, rows and arrays', () => {
    expect(hasLocalizedField([{ type: 'tabs', tabs: [{ fields: [{ type: 'row', fields: [{ name: 'title', localized: true }] }] }] }])).toBe(true)
  })

  it('is false when every field is shared by all languages', () => {
    expect(hasLocalizedField([{ name: 'zones', type: 'array', fields: [{ name: 'name' }] }])).toBe(false)
  })

  it('ignores a localized field the editor never sees', () => {
    expect(hasLocalizedField([{ name: 'slug', localized: true, admin: { hidden: true } }])).toBe(false)
  })
})
