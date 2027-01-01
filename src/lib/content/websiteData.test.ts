import { describe, expect, it } from 'vitest'

import { websiteData } from '@/lib/content/websiteData'

describe('websiteData', () => {
  const website = websiteData({ name: 'מכון רמח״ל', url: 'https://www.ramhal.com/' })

  it('names the site and its main address', () => {
    expect(website).toMatchObject({ '@type': 'WebSite', name: 'מכון רמח״ל', url: 'https://www.ramhal.com/' })
  })

  it('also gives the spelling without gershayim, which most visitors search for', () => {
    expect(website.alternateName).toContain('מכון רמחל')
  })
})
