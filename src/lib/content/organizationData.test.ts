import { describe, expect, it } from 'vitest'

import { organizationData, scriptJson } from '@/lib/content/organizationData'

const REQUIRED = { logoUrl: 'https://example.com/logo.png', name: 'מכון רמח״ל', phones: [], socialUrls: [], url: 'https://example.com' }

describe('organizationData', () => {
  it('names only the details the institute has filled in', () => {
    expect(organizationData({ ...REQUIRED, address: '', email: null })).toEqual({
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'מכון רמח״ל',
      url: 'https://example.com',
      logo: 'https://example.com/logo.png',
    })
  })

  it('carries the address, the phones and the social accounts', () => {
    const data = organizationData({ ...REQUIRED, address: 'ירושלים', phones: ['02-653-5101'], socialUrls: ['https://facebook.com/x'] })
    expect(data).toMatchObject({ address: 'ירושלים', telephone: ['02-653-5101'], sameAs: ['https://facebook.com/x'] })
  })
})

describe('scriptJson', () => {
  it('keeps text from closing the script element, and still reads back the same', () => {
    const data = { name: '</script><b>' }
    expect(scriptJson(data)).not.toContain('<')
    expect(JSON.parse(scriptJson(data))).toEqual(data)
  })
})
