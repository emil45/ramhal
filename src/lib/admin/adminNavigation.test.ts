import { describe, expect, it } from 'vitest'

import { buildAdminNavigation, editedEntity, inHebrew, isCurrentDestination } from '@/lib/admin/adminNavigation'

describe('the admin menu', () => {
  it('links every collection and global to its own page and leaves out empty groups', () => {
    const navigation = buildAdminNavigation([
      { label: 'אוספים', entities: [] },
      {
        label: 'דף הבית',
        entities: [
          { slug: 'events', type: 'collections', label: 'אירועים' },
          { slug: 'schedule', type: 'globals', label: 'לוח זמנים' },
        ],
      },
    ])

    expect(navigation).toEqual([
      {
        label: 'דף הבית',
        destinations: [
          { slug: 'events', label: 'אירועים', href: '/admin/collections/events' },
          { slug: 'schedule', label: 'לוח זמנים', href: '/admin/globals/schedule' },
        ],
      },
    ])
  })

  it('marks the list and the items inside it as the current page', () => {
    expect(isCurrentDestination('/admin/collections/books', '/admin/collections/books')).toBe(true)
    expect(isCurrentDestination('/admin/collections/books', '/admin/collections/books/12')).toBe(true)
  })

  it('does not confuse two collections whose addresses begin alike', () => {
    expect(isCurrentDestination('/admin/collections/recording', '/admin/collections/recordings')).toBe(false)
  })

  it('marks home only on the home page', () => {
    expect(isCurrentDestination('/admin', '/admin')).toBe(true)
    expect(isCurrentDestination('/admin', '/admin/collections/books')).toBe(false)
  })
})

describe('editedEntity', () => {
  it('names what is being edited', () => {
    expect(editedEntity('/admin/collections/books/12')).toEqual({ type: 'collection', slug: 'books' })
    expect(editedEntity('/admin/collections/books/create')).toEqual({ type: 'collection', slug: 'books' })
    expect(editedEntity('/admin/globals/schedule')).toEqual({ type: 'global', slug: 'schedule' })
  })

  it('is empty where nothing is being edited', () => {
    expect(editedEntity('/admin')).toBeNull()
    expect(editedEntity('/admin/collections/books')).toBeNull()
    expect(editedEntity('/admin/account')).toBeNull()
  })
})

describe('inHebrew', () => {
  it('opens a form in Hebrew whichever language was edited last', () => {
    expect(inHebrew('/admin/collections/books/12')).toBe('/admin/collections/books/12?locale=he')
  })
})
