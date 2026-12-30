import { describe, expect, it } from 'vitest'
import { showUnsavedChanges, showUnsavedChangesInGlobal } from './showUnsavedChanges'

const notice = [expect.stringContaining('UnsavedChangesNotice')]

describe('showUnsavedChanges', () => {
  it('adds the notice to a collection and keeps the rest of its configuration', () => {
    const config = showUnsavedChanges({
      slug: 'orders',
      fields: [],
      admin: { useAsTitle: 'contactName', components: { beforeListTable: ['/tabs'] } },
    })
    expect(config.slug).toBe('orders')
    expect(config.admin?.useAsTitle).toBe('contactName')
    expect(config.admin?.components?.beforeListTable).toEqual(['/tabs'])
    expect(config.admin?.components?.edit?.beforeDocumentControls).toEqual(notice)
  })

  it('adds the notice to a global that configures no components', () => {
    const config = showUnsavedChangesInGlobal({ slug: 'schedule', fields: [] })
    expect(config.admin?.components?.elements?.beforeDocumentControls).toEqual(notice)
  })
})
