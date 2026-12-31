import { refuseReadOnlyMediaDelete, refuseReadOnlyMediaUpload } from './hooks/refuseReadOnlyMediaWrites.ts'
import { revalidateStorefront } from './hooks/revalidateStorefront.ts'

import type { CollectionConfig } from 'payload'

// Recordings share Media's bucket, kept apart under their own folder so the
// audio archive's size can be read and managed on its own. Stored on each
// document too, because the public address is built from the document's prefix.
export const RECORDINGS_PREFIX = 'recordings'

// One recorded lesson: the MP3 file itself and what the site shows about it.
// The file lives in the same storage as Media (payload.config.ts), under its own
// prefix. Recordings are encoded for speech (48 kbps mono, about 22 MB an hour)
// so the archive stays small and plays quickly on a phone.
export const Recordings: CollectionConfig = {
  slug: 'recordings',
  labels: {
    singular: 'הקלטה',
    plural: 'הקלטות',
  },
  admin: {
    group: 'שיעורים',
    description: 'קובצי השמע של השיעורים המוקלטים. בדרך כלל נוח יותר להוסיף שיעור מתוך עמוד הסדרה.',
    useAsTitle: 'title',
    defaultColumns: ['title', 'series', 'durationSeconds'],
  },
  access: {
    read: () => true,
  },
  hooks: {
    // The download name is set in a hook added after the storage plugin's upload; see payload.config.ts.
    afterChange: [revalidateStorefront],
    afterDelete: [revalidateStorefront],
    beforeChange: [refuseReadOnlyMediaUpload],
    beforeDelete: [refuseReadOnlyMediaDelete],
  },
  upload: {
    mimeTypes: ['audio/mpeg'],
  },
  fields: [
    // Declared for the same reason as on Media: every storage mode must produce
    // the same schema, or a migration generated in one would drop a column.
    {
      name: 'prefix',
      type: 'text',
      label: 'קידומת',
      defaultValue: RECORDINGS_PREFIX,
      admin: { hidden: true, readOnly: true },
    },
    // The folder of its own that each upload gets in the bucket, so that no file can replace another.
    { name: '_objectKey', type: 'text', label: 'מזהה הקובץ באחסון', admin: { hidden: true, readOnly: true } },
    {
      name: 'title',
      type: 'text',
      label: 'כותרת השיעור',
      required: true,
    },
    {
      name: 'series',
      type: 'relationship',
      label: 'סדרה',
      relationTo: 'recording-series',
      required: true,
    },
    {
      name: 'durationSeconds',
      type: 'number',
      label: 'משך (בשניות)',
      min: 0,
      admin: {
        step: 1,
        description: 'לא חובה. כשממולא, האורך מוצג ליד השיעור ברשימה.',
      },
    },
    {
      name: 'legacyPath',
      type: 'text',
      label: 'מיקום בארכיון הישן',
      unique: true,
      admin: {
        hidden: true,
        readOnly: true,
      },
    },
  ],
}
