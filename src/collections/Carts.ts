import type { CollectionConfig } from 'payload'

/**
 * The carts of visitors from before the cart moved into a cookie. Only read,
 * to move each one there on its owner's next visit (src/lib/shop/legacyCart.ts).
 * Every external access path is closed.
 */
export const Carts: CollectionConfig = {
  slug: 'carts',
  labels: {
    singular: 'עגלה',
    plural: 'עגלות',
  },
  admin: {
    hidden: true,
  },
  access: {
    read: () => false,
    create: () => false,
    update: () => false,
    delete: () => false,
  },
  fields: [
    {
      name: 'sessionId',
      type: 'text',
      label: 'מזהה עגלה',
      required: true,
      unique: true,
      index: true,
    },
    {
      name: 'items',
      type: 'array',
      label: 'פריטים',
      labels: { singular: 'פריט', plural: 'פריטים' },
      fields: [
        {
          name: 'book',
          type: 'relationship',
          label: 'ספר',
          relationTo: 'books',
          required: true,
        },
        {
          // The `id` of the row in the book's `colors` list. A book's colours
          // are edited in place, so the id — not the name — is what keeps a
          // cart line pointing at the colour the visitor picked.
          name: 'colorId',
          type: 'text',
          label: 'מזהה צבע',
          admin: { hidden: true },
        },
        {
          name: 'quantity',
          type: 'number',
          label: 'כמות',
          required: true,
          min: 1,
          defaultValue: 1,
        },
      ],
    },
  ],
}
