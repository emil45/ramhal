import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'
import { sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "announcements" ADD COLUMN "time" varchar;
  ALTER TABLE "announcements" ADD COLUMN "phone" varchar;
  ALTER TABLE "announcements" ADD COLUMN "artwork_id" integer;
  ALTER TABLE "announcements_locales" ADD COLUMN "days" varchar;
  ALTER TABLE "announcements_locales" ADD COLUMN "location" varchar;
  ALTER TABLE "events" ADD COLUMN "time" varchar;
  ALTER TABLE "events" ADD COLUMN "phone" varchar;
  ALTER TABLE "events" ADD COLUMN "artwork_id" integer;
  ALTER TABLE "announcements" ADD CONSTRAINT "announcements_artwork_id_media_id_fk" FOREIGN KEY ("artwork_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "events" ADD CONSTRAINT "events_artwork_id_media_id_fk" FOREIGN KEY ("artwork_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "announcements_artwork_idx" ON "announcements" USING btree ("artwork_id");
  CREATE INDEX "events_artwork_idx" ON "events" USING btree ("artwork_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "announcements" DROP CONSTRAINT "announcements_artwork_id_media_id_fk";
  
  ALTER TABLE "events" DROP CONSTRAINT "events_artwork_id_media_id_fk";
  
  DROP INDEX "announcements_artwork_idx";
  DROP INDEX "events_artwork_idx";
  ALTER TABLE "announcements" DROP COLUMN "time";
  ALTER TABLE "announcements" DROP COLUMN "phone";
  ALTER TABLE "announcements" DROP COLUMN "artwork_id";
  ALTER TABLE "announcements_locales" DROP COLUMN "days";
  ALTER TABLE "announcements_locales" DROP COLUMN "location";
  ALTER TABLE "events" DROP COLUMN "time";
  ALTER TABLE "events" DROP COLUMN "phone";
  ALTER TABLE "events" DROP COLUMN "artwork_id";`)
}
