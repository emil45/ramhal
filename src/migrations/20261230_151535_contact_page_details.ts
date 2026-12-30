import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'
import { sql } from '@payloadcms/db-postgres'

// The mobile number and the hours are those of the old website's contact page, so that the new page
// opens complete. From here on the editor owns them, in the admin's site settings. A database with no
// settings yet is left alone: the seed fills it.
const MOBILE_PHONE = '054-685-0857'
const HOURS = [
  {
    locale: 'he',
    phoneHours: 'ימים א׳–ה׳, 9:00–19:00',
    openingHours: 'ימים א׳–ה׳, 9:00–14:00\nלאחר שעות אלו בתיאום מראש בלבד',
  },
  {
    locale: 'en',
    phoneHours: 'Sunday to Thursday, 9:00–19:00 (Israel time)',
    openingHours: 'Sunday to Thursday, 9:00–14:00\nAfter these hours by appointment only',
  },
  {
    locale: 'fr',
    phoneHours: 'Du dimanche au jeudi, 9h00–19h00 (heure d’Israël)',
    openingHours: 'Du dimanche au jeudi, 9h00–14h00\nEn dehors de ces heures, sur rendez-vous uniquement',
  },
]

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_settings" ADD COLUMN "contact_mobile_phone" varchar;
  ALTER TABLE "site_settings" ADD COLUMN "contact_mobile_has_whats_app" boolean DEFAULT false;
  ALTER TABLE "site_settings_locales" ADD COLUMN "contact_phone_hours" varchar;
  ALTER TABLE "site_settings_locales" ADD COLUMN "contact_opening_hours" varchar;`)

  await db.execute(sql`UPDATE "site_settings" SET "contact_mobile_phone" = ${MOBILE_PHONE}`)
  for (const { locale, phoneHours, openingHours } of HOURS) {
    await db.execute(sql`
      UPDATE "site_settings_locales"
      SET "contact_phone_hours" = ${phoneHours}, "contact_opening_hours" = ${openingHours}
      WHERE "_locale" = ${locale}::"_locales"`)
  }
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_settings" DROP COLUMN "contact_mobile_phone";
  ALTER TABLE "site_settings" DROP COLUMN "contact_mobile_has_whats_app";
  ALTER TABLE "site_settings_locales" DROP COLUMN "contact_phone_hours";
  ALTER TABLE "site_settings_locales" DROP COLUMN "contact_opening_hours";`)
}
