import type { Payload } from 'payload'

import { SKIP_STOREFRONT_REVALIDATION } from './collections/hooks/revalidateStorefront.ts'
import { DEFAULT_SOCIAL_LINKS } from './lib/content/socialLinks.ts'

type LocalizedText = { en: string; fr: string; he: string }

// Seed values. Categories describe a kind of work, never a language:
// hebrew-books/french-books/english-books were removed for exactly that
// reason and must not be re-added here.
const CATEGORIES: { slug: string; title: LocalizedText }[] = [
  {
    slug: 'siddurim-machzorim',
    title: { he: 'סידורים ומחזורים', en: 'Siddurim and Machzorim', fr: "Sidourim et Ma'hzorim" },
  },
]

/**
 * Creates the category by slug if it does not already exist. Does nothing
 * otherwise — a category the son has since retitled must survive every
 * later boot untouched (an earlier version restored these titles on every
 * restart, silently erasing his edits).
 */
async function upsertCategory(payload: Payload, entry: (typeof CATEGORIES)[number]): Promise<void> {
  const existing = await payload.find({
    collection: 'categories',
    where: { slug: { equals: entry.slug } },
    limit: 1,
  })
  if (existing.docs.length > 0) return

  const created = await payload.create({
    collection: 'categories',
    locale: 'he',
    data: { title: entry.title.he, slug: entry.slug },
    context: SKIP_STOREFRONT_REVALIDATION,
  })
  await payload.update({ collection: 'categories', id: created.id, locale: 'en', data: { title: entry.title.en }, context: SKIP_STOREFRONT_REVALIDATION })
  await payload.update({ collection: 'categories', id: created.id, locale: 'fr', data: { title: entry.title.fr }, context: SKIP_STOREFRONT_REVALIDATION })
}

/**
 * Writes the default schedule only when none exists yet — same reasoning as
 * seedShippingSettings above.
 */
async function seedSchedule(payload: Payload): Promise<void> {
  const existing = await payload.findGlobal({ slug: 'schedule', locale: 'he' })
  if ((existing.shiurim && existing.shiurim.length > 0) || (existing.prayers && existing.prayers.length > 0)) return

  await payload.updateGlobal({
    slug: 'schedule',
    locale: 'he',
    data: {
      shiurim: [
        { title: 'דרך ה׳', weekdays: ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday'], time: 'בין מנחה לערבית' },
        { title: 'אדיר במרום', weekdays: ['tuesday'], time: '20:30' },
        { title: 'תיקונים חדשים', weekdays: ['thursday'], time: '21:00' },
      ],
      prayers: [
        { name: 'שחרית', time: 'נץ החמה' },
        { name: 'מנחה', time: '19:00' },
        { name: 'ערבית', time: '20:00' },
      ],
    },
    context: SKIP_STOREFRONT_REVALIDATION,
  })
}

// Contact details as the legacy sites publish them.
// The two legacy sites list different emails; this is the Hebrew site's, which
// is the institute's primary one. The son corrects it in the admin.
const CONTACT_ADDRESS: LocalizedText = {
  he: 'הרב רפאל קצנלבוגן 73, ירושלים',
  en: '73 Katzenelbogen St, Jerusalem 91431, Israel',
  fr: '73 rue Katzenelbogen, Jérusalem 91431, Israël',
}
const CONTACT_PHONE = '+972-2-653-5101'
const CONTACT_MOBILE_PHONE = '054-685-0857'
const PHONE_HOURS: LocalizedText = {
  he: 'ימים א׳–ה׳, 9:00–19:00',
  en: 'Sunday to Thursday, 9:00–19:00 (Israel time)',
  fr: 'Du dimanche au jeudi, 9h00–19h00 (heure d’Israël)',
}
const OPENING_HOURS: LocalizedText = {
  he: 'ימים א׳–ה׳, 9:00–14:00\nלאחר שעות אלו בתיאום מראש בלבד',
  en: 'Sunday to Thursday, 9:00–14:00\nAfter these hours by appointment only',
  fr: 'Du dimanche au jeudi, 9h00–14h00\nEn dehors de ces heures, sur rendez-vous uniquement',
}
const CONTACT_EMAIL = 'ramhalcom@gmail.com'

/**
 * Writes the contact details only when none exist yet — same reasoning as
 * seedShippingSettings above.
 */
async function seedContactDetails(payload: Payload): Promise<void> {
  const existing = await payload.findGlobal({ slug: 'siteSettings', locale: 'he' })
  if (existing.contact?.address || existing.contact?.phone || existing.contact?.email) return

  await payload.updateGlobal({
    slug: 'siteSettings',
    locale: 'he',
    data: {
      contact: {
        address: CONTACT_ADDRESS.he,
        phone: CONTACT_PHONE,
        morePhones: [{ number: CONTACT_MOBILE_PHONE }],
        phoneHours: PHONE_HOURS.he,
        openingHours: OPENING_HOURS.he,
        email: CONTACT_EMAIL,
      },
    },
    context: SKIP_STOREFRONT_REVALIDATION,
  })
  for (const locale of ['en', 'fr'] as const) {
    await payload.updateGlobal({
      slug: 'siteSettings',
      locale,
      data: {
        contact: {
          address: CONTACT_ADDRESS[locale],
          phoneHours: PHONE_HOURS[locale],
          openingHours: OPENING_HOURS[locale],
        },
      },
      context: SKIP_STOREFRONT_REVALIDATION,
    })
  }
}

/** Initialises the institute's accounts only when an editor has not already
 * created any social links. Once the array has content, the admin owns it. */
async function seedSocialLinks(payload: Payload): Promise<void> {
  const existing = await payload.findGlobal({ slug: 'siteSettings', locale: 'he' })
  if (existing.socialLinks && existing.socialLinks.length > 0) return

  await payload.updateGlobal({
    slug: 'siteSettings',
    locale: 'he',
    data: { socialLinks: DEFAULT_SOCIAL_LINKS },
    context: SKIP_STOREFRONT_REVALIDATION,
  })
}

/**
 * Runs explicitly through `npm run seed` and remains safe to repeat on a
 * database the son has already been editing for months, not just on a fresh
 * one. Every write above is initialise-if-
 * missing, never overwrite-if-present — the previous unconditional-update
 * version restored default category titles, shipping rates, and the
 * timetable on every restart, silently erasing his edits. Verified by
 * editing a shipping rate in the admin, restarting, and confirming the edit
 * survives.
 */
export async function seed(payload: Payload): Promise<void> {
  for (const category of CATEGORIES) {
    await upsertCategory(payload, category)
  }
  await seedSchedule(payload)
  await seedContactDetails(payload)
  await seedSocialLinks(payload)
}
