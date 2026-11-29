import { generateSlugFromTitle } from './hooks/generateSlugFromTitle.ts'
import { revalidateStorefront } from './hooks/revalidateStorefront.ts'
import { RECORDING_LANGUAGES, RECORDING_TOPICS } from '../lib/courses/recordingOptions.ts'

import type { CollectionConfig } from 'payload'

// A course of recorded audio lessons, the successor of a folder in the old
// site's MP3 archive. Each series is recorded in one language, so its title is
// one plain field, not localised: the French courses are shown on the Hebrew
// site too, under their French titles.
export const RecordingSeries: CollectionConfig = {
  slug: 'recording-series',
  typescript: { interface: 'RecordingSeries' },
  labels: {
    singular: 'סדרת שיעורים מוקלטים',
    plural: 'שיעורים מוקלטים',
  },
  // Drag-and-drop in the list sets the order the series appear on the site.
  orderable: true,
  admin: {
    group: 'תוכן',
    description:
      'שיעורי השמע שבעמוד ״שיעורים מוקלטים״. כל סדרה מרכזת הקלטות בשפה אחת; גוררים שורה כדי לשנות את הסדר באתר.',
    useAsTitle: 'title',
    defaultColumns: ['title', 'language', 'topic', 'relatedBooks'],
  },
  access: {
    read: () => true,
  },
  hooks: {
    afterChange: [revalidateStorefront],
    afterDelete: [revalidateStorefront],
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      label: 'שם הסדרה',
      required: true,
    },
    {
      name: 'slug',
      type: 'text',
      label: 'כתובת בעמוד (URL)',
      required: true,
      unique: true,
      index: true,
      hooks: { beforeValidate: [generateSlugFromTitle] },
      admin: {
        position: 'sidebar',
        description: 'נוצרת אוטומטית משם הסדרה. אם משנים אותה, קישורים ישנים לסדרה יפסיקו לעבוד.',
      },
    },
    {
      name: 'language',
      type: 'select',
      label: 'שפת השיעורים',
      required: true,
      defaultValue: 'he',
      options: RECORDING_LANGUAGES.map((language) => ({ label: language.label, value: language.value })),
      admin: { position: 'sidebar' },
    },
    {
      name: 'topic',
      type: 'select',
      label: 'נושא',
      required: true,
      defaultValue: 'books',
      options: RECORDING_TOPICS.map((topic) => ({ label: topic.label, value: topic.value })),
      admin: {
        position: 'sidebar',
        description: 'לפי הנושא מקובצות הסדרות בעמוד.',
      },
    },
    {
      name: 'relatedBooks',
      type: 'relationship',
      label: 'הספר בחנות',
      relationTo: 'books',
      hasMany: true,
      admin: {
        description: 'הספר שהסדרה מלמדת, אם יש. בעמוד הסדרה יופיע קישור לספר, ובעמוד הספר — קישור להאזנה.',
      },
    },
    {
      name: 'recordings',
      type: 'join',
      label: 'ההקלטות בסדרה',
      collection: 'recordings',
      on: 'series',
      // The editor drags the lessons into teaching order here; the site plays them in that order.
      orderable: true,
      defaultLimit: 0,
      admin: {
        defaultColumns: ['title', 'durationSeconds'],
        description: 'גוררים שורה כדי לשנות את סדר השיעורים. כדי להוסיף שיעור — ״הוספת חדש״ ובחירת קובץ MP3.',
      },
    },
  ],
}
