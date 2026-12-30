import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'
import { sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_site_header_logo_size" AS ENUM('regular', 'large', 'largest');
  CREATE TABLE "site_header" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"logo_size" "enum_site_header_logo_size" DEFAULT 'regular' NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "site_header_locales" (
  	"menu_names_catalogue" varchar,
  	"menu_names_courses" varchar,
  	"menu_names_recordings" varchar,
  	"menu_names_questions" varchar,
  	"menu_names_beit_ramhal" varchar,
  	"menu_names_ramhal" varchar,
  	"menu_names_chriqui" varchar,
  	"menu_names_donate" varchar,
  	"menu_names_contact" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "site_header_locales" ADD CONSTRAINT "site_header_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_header"("id") ON DELETE cascade ON UPDATE no action;
  CREATE UNIQUE INDEX "site_header_locales_locale_parent_id_unique" ON "site_header_locales" USING btree ("_locale","_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "site_header" CASCADE;
  DROP TABLE "site_header_locales" CASCADE;
  DROP TYPE "public"."enum_site_header_logo_size";`)
}
