import { describe, expect, it } from 'vitest'

import { isOnlineOrderingOpen } from '@/lib/shop/onlineOrdering'

describe('isOnlineOrderingOpen', () => {
  it('sells online on the Hebrew site', () => {
    expect(isOnlineOrderingOpen('he')).toBe(true)
  })

  it.each(['en', 'fr'] as const)('does not sell online on the %s site until shipping abroad is priced', (locale) => {
    expect(isOnlineOrderingOpen(locale)).toBe(false)
  })
})
