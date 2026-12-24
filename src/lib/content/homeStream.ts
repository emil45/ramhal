import type { Media } from '@/payload-types'
import type { RichTextContent } from '@/lib/content/richText'

type NewsLink = {
  label?: string | null
  url?: string | null
}

type StreamAnnouncement = {
  id: string | number
  title?: string | null
  // Never blank in practice once a document has been saved at least once —
  // the fallback below is for the requested locale specifically having no
  // title, not for a title
  // missing everywhere.
  displayTitle?: string | null
  body?: RichTextContent | null
  artwork?: number | Media | null
  image?: number | Media | null
  mobileImage?: number | Media | null
  link?: NewsLink | null
  startsAt: string
  days?: string | null
  time?: string | null
  location?: string | null
  phone?: string | null
}

type StreamEvent = {
  id: string | number
  title?: string | null
  displayTitle?: string | null
  description?: RichTextContent | null
  artwork?: number | Media | null
  image?: number | Media | null
  mobileImage?: number | Media | null
  link?: NewsLink | null
  startsAt: string
  time?: string | null
  location?: string | null
  phone?: string | null
}

export type NewsItem = {
  id: string
  kind: 'announcement' | 'event'
  title: string
  body: RichTextContent | null
  // A photograph without lettering. It fills the stage, with the item's own
  // words set beside it.
  artwork: Media | null
  // A finished poster, its wording drawn into it. Shown whole, and only when
  // there is no artwork.
  image: Media | null
  // A portrait crop of the same poster for narrow screens; without one, phones
  // are shown `image`.
  mobileImage: Media | null
  link: { label: string; url: string } | null
  date: string
  // When a recurring item takes place, in words ("every Thursday"). An event
  // takes place on `date` instead.
  days: string | null
  time: string | null
  location: string | null
  phone: string | null
}

function resolveImage(image: number | Media | null | undefined): Media | null {
  return typeof image === 'object' && image !== null ? image : null
}

function resolveText(text: string | null | undefined): string | null {
  return text?.trim() || null
}

function resolveLink(link: NewsLink | null | undefined): NewsItem['link'] {
  const label = link?.label?.trim()
  const url = link?.url?.trim()
  return label && url ? { label, url } : null
}

/** Announcements first, then events. Each list keeps the order it arrives in —
 * the queries in announcementsData.ts and eventsData.ts decide it. */
export function buildNewsStream(announcements: StreamAnnouncement[], events: StreamEvent[]): NewsItem[] {
  return [
    ...announcements.map((announcement) => ({
      id: String(announcement.id),
      kind: 'announcement' as const,
      title: announcement.title ?? announcement.displayTitle ?? '',
      body: announcement.body ?? null,
      artwork: resolveImage(announcement.artwork),
      image: resolveImage(announcement.image),
      mobileImage: resolveImage(announcement.mobileImage),
      link: resolveLink(announcement.link),
      date: announcement.startsAt,
      days: resolveText(announcement.days),
      time: resolveText(announcement.time),
      location: resolveText(announcement.location),
      phone: resolveText(announcement.phone),
    })),
    ...events.map((event) => ({
      id: String(event.id),
      kind: 'event' as const,
      title: event.title ?? event.displayTitle ?? '',
      body: event.description ?? null,
      artwork: resolveImage(event.artwork),
      image: resolveImage(event.image),
      mobileImage: resolveImage(event.mobileImage),
      link: resolveLink(event.link),
      date: event.startsAt,
      days: null,
      time: resolveText(event.time),
      location: resolveText(event.location),
      phone: resolveText(event.phone),
    })),
  ]
}
