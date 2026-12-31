import { refuseReadOnlyMediaDelete, refuseReadOnlyMediaUpload } from './hooks/refuseReadOnlyMediaWrites.ts'
import { revalidateStorefront, revalidateStorefrontUnlessNew } from './hooks/revalidateStorefront.ts'

import type { CollectionConfig } from 'payload'

// Where the files live is decided in payload.config.ts — local disk, an
// S3-compatible bucket when the S3_* variables are set, or read-only when only
// S3_PUBLIC_URL is (src/lib/platform/mediaStorage.ts). The collection's shape
// is the same either way.
export const Media: CollectionConfig = {
  slug: 'media',
  labels: {
    singular: 'קובץ',
    plural: 'תמונות וקבצים',
  },
  admin: {
    group: 'תוכן',
    description: 'כל התמונות באתר. כדאי למלא טקסט חלופי: הוא עוזר לנגישות ולמציאת האתר בגוגל.',
    pagination: { defaultLimit: 25 },
    // The prefix column is storage plumbing, not something to read.
    defaultColumns: ['filename', 'alt', 'updatedAt'],
    components: {
      beforeListTable: ['/components/admin/MediaQuickFilters#MediaQuickFilters'],
    },
  },
  // Payload's default is "signed-in users only", which makes every cover a
  // 403 for an anonymous visitor — and invisible to a developer who is logged
  // into /admin in the same browser. Uploaded files are public by nature;
  // writing stays restricted to signed-in users.
  access: {
    read: () => true,
  },
  hooks: {
    afterChange: [revalidateStorefrontUnlessNew],
    afterDelete: [revalidateStorefront],
    beforeChange: [refuseReadOnlyMediaUpload],
    beforeDelete: [refuseReadOnlyMediaDelete],
  },
  upload: {
    imageSizes: [
      { name: 'thumbnail', width: 400 },
      { name: 'card', width: 800 },
      { name: 'full', width: 1600 },
    ],
  },
  fields: [
    // Declared here rather than left to the storage plugin, which adds it only
    // when it is disabled or given a prefix option. Every media mode — local
    // disk, read-only, read-write — must produce the same schema, or a migration
    // generated in one would drop the column production has.
    {
      name: 'prefix',
      type: 'text',
      label: 'קידומת',
      defaultValue: '',
      admin: { hidden: true, readOnly: true },
    },
    // The folder of its own that each upload gets in the bucket, so that no file can replace another.
    { name: '_objectKey', type: 'text', label: 'מזהה הקובץ באחסון', admin: { hidden: true, readOnly: true } },
    {
      name: 'alt',
      type: 'text',
      label: 'טקסט חלופי',
      localized: true,
      admin: {
        description: 'תיאור קצר של מה שרואים בתמונה, לקוראי מסך ולגוגל.',
        components: { Cell: '/components/admin/AltTextCell#AltTextCell' },
      },
    },
  ],
}
