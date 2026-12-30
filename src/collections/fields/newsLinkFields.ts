import { validateNewsLinkUrl } from '../../lib/content/newsLink.ts'

import type { Field } from 'payload'

/** A link under an announcement or an event; it shows on the site only when both parts are filled in. */
export function newsLinkFields(): Field[] {
  return [
    {
      name: 'link',
      type: 'group',
      label: 'קישור',
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'label', type: 'text', label: 'טקסט הקישור', localized: true },
            { name: 'url', type: 'text', label: 'כתובת', validate: validateNewsLinkUrl },
          ],
        },
      ],
    },
  ]
}
