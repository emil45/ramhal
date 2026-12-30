import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'
import { sql } from '@payloadcms/db-postgres'

// The one mobile number becomes the first row of a list, so the institute can add more, each with its own
// WhatsApp mark. The two old columns can go: no published version of the site ever read them.
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "site_settings_contact_more_phones" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"number" varchar NOT NULL,
  	"has_whats_app" boolean DEFAULT false
  );
  
  ALTER TABLE "site_settings_contact_more_phones" ADD CONSTRAINT "site_settings_contact_more_phones_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "site_settings_contact_more_phones_order_idx" ON "site_settings_contact_more_phones" USING btree ("_order");
  CREATE INDEX "site_settings_contact_more_phones_parent_id_idx" ON "site_settings_contact_more_phones" USING btree ("_parent_id");

  INSERT INTO "site_settings_contact_more_phones" ("_order", "_parent_id", "id", "number", "has_whats_app")
  SELECT 1, "id", left(md5(random()::text), 24), "contact_mobile_phone", "contact_mobile_has_whats_app"
  FROM "site_settings" WHERE "contact_mobile_phone" <> '';

  ALTER TABLE "site_settings" DROP COLUMN "contact_mobile_phone";
  ALTER TABLE "site_settings" DROP COLUMN "contact_mobile_has_whats_app";`)
}

/** Keeps the first number only: the old columns hold one. */
export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`

  ALTER TABLE "site_settings" ADD COLUMN "contact_mobile_phone" varchar;
  ALTER TABLE "site_settings" ADD COLUMN "contact_mobile_has_whats_app" boolean DEFAULT false;

  UPDATE "site_settings"
  SET "contact_mobile_phone" = "phones"."number", "contact_mobile_has_whats_app" = "phones"."has_whats_app"
  FROM "site_settings_contact_more_phones" AS "phones"
  WHERE "phones"."_parent_id" = "site_settings"."id" AND "phones"."_order" = 1;

  DROP TABLE "site_settings_contact_more_phones" CASCADE;`)
}
