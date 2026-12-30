import type { Field } from 'payload'

/**
 * The one picture of a news item. The editor sees a single picture box
 * (NewsPictureField), which asks whether it is a photograph or a finished
 * poster and stores it in the matching field; the two stored fields draw no
 * input of their own.
 */
export function newsPictureFields(): Field[] {
  const drawnByThePictureBox = { components: { Field: '/components/admin/HiddenField#HiddenField' } }
  return [
    {
      name: 'newsPicture',
      type: 'ui',
      label: 'תמונה',
      admin: {
        components: { Cell: '/components/admin/NewsPictureCell#NewsPictureCell', Field: '/components/admin/NewsPictureField#NewsPictureField' },
      },
    },
    { name: 'artwork', type: 'upload', relationTo: 'media', label: 'תמונת רקע', admin: drawnByThePictureBox },
    { name: 'image', type: 'upload', relationTo: 'media', label: 'מודעה', admin: drawnByThePictureBox },
    {
      name: 'mobileImage',
      type: 'upload',
      relationTo: 'media',
      label: 'מודעה לטלפון (לא חובה)',
      admin: {
        condition: (data) => Boolean(data.image) && !data.artwork,
        description: 'אותה מודעה לאורך, ביחס 4:5 (למשל 1080×1350). בלעדיה הטלפון מציג את המודעה הרגילה.',
      },
    },
  ]
}
