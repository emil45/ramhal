import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'
import { sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_header" ADD COLUMN "logo_id" integer;
  ALTER TABLE "site_header" ADD CONSTRAINT "site_header_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "site_header_logo_idx" ON "site_header" USING btree ("logo_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_header" DROP CONSTRAINT "site_header_logo_id_media_id_fk";
  
  DROP INDEX "site_header_logo_idx";
  ALTER TABLE "site_header" DROP COLUMN "logo_id";`)
}
