import 'server-only'

import config from '@payload-config'
import { getPayload } from 'payload'

import { withHebrewPictures } from '@/lib/content/newsPictures'
import { DEFAULT_LOCALE } from '@/lib/locale/locale'

import type { Event } from '@/payload-types'
import type { Locale } from '@/lib/locale/locale'

/** Every event, in date order. Editors remove an event by deleting it. */
export async function getEvents(locale: Locale): Promise<Event[]> {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({ collection: 'events', locale, pagination: false, sort: 'startsAt' })
  if (locale === DEFAULT_LOCALE) return docs

  const inHebrew = await payload.find({
    collection: 'events',
    locale: DEFAULT_LOCALE,
    pagination: false,
    select: { artwork: true, image: true, mobileImage: true },
  })
  return withHebrewPictures(docs, inHebrew.docs)
}
