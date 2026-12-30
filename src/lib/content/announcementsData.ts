import 'server-only'

import config from '@payload-config'
import { getPayload } from 'payload'

import { withHebrewPictures } from '@/lib/content/newsPictures'
import { DEFAULT_LOCALE } from '@/lib/locale/locale'

import type { Announcement } from '@/payload-types'
import type { Locale } from '@/lib/locale/locale'

/** Every announcement, newest first. Editors remove an announcement by deleting it. */
export async function getAnnouncements(locale: Locale): Promise<Announcement[]> {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({ collection: 'announcements', locale, pagination: false, sort: '-startsAt' })
  if (locale === DEFAULT_LOCALE) return docs

  const inHebrew = await payload.find({
    collection: 'announcements',
    locale: DEFAULT_LOCALE,
    pagination: false,
    select: { artwork: true, image: true, mobileImage: true },
  })
  return withHebrewPictures(docs, inHebrew.docs)
}
