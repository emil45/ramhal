import { describe, expect, it } from 'vitest'

import { resolveSiteLogo } from '@/lib/content/siteLogo'

const upload = { id: 1, createdAt: '', updatedAt: '', url: '/api/media/file/new-logo.png', width: 900, height: 300 }

describe('resolveSiteLogo', () => {
  it('is the institute’s own logo until an editor uploads one', () => {
    expect(resolveSiteLogo(null)).toEqual({ src: '/logo.png', width: 362, height: 512, isUploaded: false })
  })

  it('is the uploaded picture, in its own proportions', () => {
    expect(resolveSiteLogo(upload)).toEqual({ src: upload.url, width: 900, height: 300, isUploaded: true })
  })

  it('returns to the institute’s own logo when the uploaded file cannot be shown', () => {
    expect(resolveSiteLogo({ ...upload, url: null }).isUploaded).toBe(false)
  })
})
