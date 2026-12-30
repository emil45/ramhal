import type { Field } from 'payload'

/**
 * What an announcement and an event show their editor beyond their own fields:
 * whether the saved item is on the homepage, at the top of its page and in the
 * list, and how the words and picture on screen will look there. All
 * presentational: they store nothing.
 */
export function newsOverviewFields(): Field[] {
  return [
    {
      name: 'newsSummary',
      type: 'ui',
      label: 'סיכום',
      admin: { disableListColumn: true, components: { Field: '/components/admin/NewsSummary#NewsSummary' } },
    },
    {
      name: 'newsStatus',
      type: 'ui',
      label: 'בדף הבית',
      admin: { components: { Cell: '/components/admin/NewsStatusCell#NewsStatusCell' } },
    },
    {
      name: 'newsPreview',
      type: 'ui',
      label: 'תצוגה מקדימה',
      admin: { disableListColumn: true, position: 'sidebar', components: { Field: '/components/admin/NewsPreview#NewsPreview' } },
    },
  ]
}
