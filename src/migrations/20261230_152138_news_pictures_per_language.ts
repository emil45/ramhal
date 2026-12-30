import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'
import { sql } from '@payloadcms/db-postgres'

/**
 * The pictures of announcements and events move from one for every language to
 * one for each. Every existing picture becomes the Hebrew one, which the other
 * languages show until they get their own, so the site looks the same.
 *
 * The old columns on announcements and events are kept on purpose, no longer
 * read or written: the previous version of the site still works from them, so
 * going back is `wrangler rollback` and nothing else. Drop them in a later
 * migration once that is no longer wanted.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  DROP INDEX "announcements_artwork_idx";
  DROP INDEX "announcements_image_idx";
  DROP INDEX "announcements_mobile_image_idx";
  DROP INDEX "events_artwork_idx";
  DROP INDEX "events_image_idx";
  DROP INDEX "events_mobile_image_idx";
  ALTER TABLE "announcements_locales" ADD COLUMN "artwork_id" integer;
  ALTER TABLE "announcements_locales" ADD COLUMN "image_id" integer;
  ALTER TABLE "announcements_locales" ADD COLUMN "mobile_image_id" integer;
  ALTER TABLE "events_locales" ADD COLUMN "artwork_id" integer;
  ALTER TABLE "events_locales" ADD COLUMN "image_id" integer;
  ALTER TABLE "events_locales" ADD COLUMN "mobile_image_id" integer;
  ALTER TABLE "announcements_locales" ADD CONSTRAINT "announcements_locales_artwork_id_media_id_fk" FOREIGN KEY ("artwork_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "announcements_locales" ADD CONSTRAINT "announcements_locales_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "announcements_locales" ADD CONSTRAINT "announcements_locales_mobile_image_id_media_id_fk" FOREIGN KEY ("mobile_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "events_locales" ADD CONSTRAINT "events_locales_artwork_id_media_id_fk" FOREIGN KEY ("artwork_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "events_locales" ADD CONSTRAINT "events_locales_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "events_locales" ADD CONSTRAINT "events_locales_mobile_image_id_media_id_fk" FOREIGN KEY ("mobile_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "announcements_artwork_idx" ON "announcements_locales" USING btree ("artwork_id","_locale");
  CREATE INDEX "announcements_image_idx" ON "announcements_locales" USING btree ("image_id","_locale");
  CREATE INDEX "announcements_mobile_image_idx" ON "announcements_locales" USING btree ("mobile_image_id","_locale");
  CREATE INDEX "events_artwork_idx" ON "events_locales" USING btree ("artwork_id","_locale");
  CREATE INDEX "events_image_idx" ON "events_locales" USING btree ("image_id","_locale");
  CREATE INDEX "events_mobile_image_idx" ON "events_locales" USING btree ("mobile_image_id","_locale");`)

  await db.execute(sql`
  INSERT INTO "announcements_locales" ("_locale", "_parent_id", "artwork_id", "image_id", "mobile_image_id")
  SELECT 'he', "id", "artwork_id", "image_id", "mobile_image_id" FROM "announcements"
  WHERE COALESCE("artwork_id", "image_id", "mobile_image_id") IS NOT NULL
  ON CONFLICT ("_locale", "_parent_id") DO UPDATE
  SET "artwork_id" = EXCLUDED."artwork_id", "image_id" = EXCLUDED."image_id", "mobile_image_id" = EXCLUDED."mobile_image_id";

  INSERT INTO "events_locales" ("_locale", "_parent_id", "artwork_id", "image_id", "mobile_image_id")
  SELECT 'he', "id", "artwork_id", "image_id", "mobile_image_id" FROM "events"
  WHERE COALESCE("artwork_id", "image_id", "mobile_image_id") IS NOT NULL
  ON CONFLICT ("_locale", "_parent_id") DO UPDATE
  SET "artwork_id" = EXCLUDED."artwork_id", "image_id" = EXCLUDED."image_id", "mobile_image_id" = EXCLUDED."mobile_image_id";`)
}

/** Forgets the pictures chosen for each language since; the old columns still hold the ones from before. */
export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  DROP INDEX "announcements_artwork_idx";
  DROP INDEX "announcements_image_idx";
  DROP INDEX "announcements_mobile_image_idx";
  DROP INDEX "events_artwork_idx";
  DROP INDEX "events_image_idx";
  DROP INDEX "events_mobile_image_idx";
  ALTER TABLE "announcements_locales" DROP COLUMN "artwork_id";
  ALTER TABLE "announcements_locales" DROP COLUMN "image_id";
  ALTER TABLE "announcements_locales" DROP COLUMN "mobile_image_id";
  ALTER TABLE "events_locales" DROP COLUMN "artwork_id";
  ALTER TABLE "events_locales" DROP COLUMN "image_id";
  ALTER TABLE "events_locales" DROP COLUMN "mobile_image_id";
  CREATE INDEX "announcements_artwork_idx" ON "announcements" USING btree ("artwork_id");
  CREATE INDEX "announcements_image_idx" ON "announcements" USING btree ("image_id");
  CREATE INDEX "announcements_mobile_image_idx" ON "announcements" USING btree ("mobile_image_id");
  CREATE INDEX "events_artwork_idx" ON "events" USING btree ("artwork_id");
  CREATE INDEX "events_image_idx" ON "events" USING btree ("image_id");
  CREATE INDEX "events_mobile_image_idx" ON "events" USING btree ("mobile_image_id");`)
}
