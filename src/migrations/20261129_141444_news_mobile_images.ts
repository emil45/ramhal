import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'
import { sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "announcements" ADD COLUMN "mobile_image_id" integer;
  ALTER TABLE "events" ADD COLUMN "mobile_image_id" integer;
  ALTER TABLE "announcements" ADD CONSTRAINT "announcements_mobile_image_id_media_id_fk" FOREIGN KEY ("mobile_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "events" ADD CONSTRAINT "events_mobile_image_id_media_id_fk" FOREIGN KEY ("mobile_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "announcements_mobile_image_idx" ON "announcements" USING btree ("mobile_image_id");
  CREATE INDEX "events_mobile_image_idx" ON "events" USING btree ("mobile_image_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "announcements" DROP CONSTRAINT "announcements_mobile_image_id_media_id_fk";
  
  ALTER TABLE "events" DROP CONSTRAINT "events_mobile_image_id_media_id_fk";
  
  DROP INDEX "announcements_mobile_image_idx";
  DROP INDEX "events_mobile_image_idx";
  ALTER TABLE "announcements" DROP COLUMN "mobile_image_id";
  ALTER TABLE "events" DROP COLUMN "mobile_image_id";`)
}
