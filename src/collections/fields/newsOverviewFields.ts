import type { Field } from 'payload'

/**
 * What an announcement and an event show their editor beyond their own fields:
 * a summary at the top of the page, and a picture and a homepage status in the
 * list. All three are presentational: they store nothing.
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
      name: 'newsPicture',
      type: 'ui',
      label: 'תמונה',
      admin: { components: { Cell: '/components/admin/NewsPictureCell#NewsPictureCell' } },
    },
    {
      name: 'newsStatus',
      type: 'ui',
      label: 'בדף הבית',
      admin: { components: { Cell: '/components/admin/NewsStatusCell#NewsStatusCell' } },
    },
  ]
}
