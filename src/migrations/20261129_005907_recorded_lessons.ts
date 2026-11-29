import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'
import { sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_recording_series_language" AS ENUM('he', 'fr');
  CREATE TYPE "public"."enum_recording_series_topic" AS ENUM('books', 'festivals', 'themes', 'meditation');
  CREATE TABLE "recording_series" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"_order" varchar,
  	"title" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"language" "enum_recording_series_language" DEFAULT 'he' NOT NULL,
  	"topic" "enum_recording_series_topic" DEFAULT 'books' NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "recording_series_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"books_id" integer
  );
  
  CREATE TABLE "recordings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"_recordings_recordings_order" varchar,
  	"prefix" varchar DEFAULT 'recordings',
  	"title" varchar NOT NULL,
  	"series_id" integer NOT NULL,
  	"duration_seconds" numeric,
  	"legacy_path" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "recording_series_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "recordings_id" integer;
  ALTER TABLE "recording_series_rels" ADD CONSTRAINT "recording_series_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."recording_series"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "recording_series_rels" ADD CONSTRAINT "recording_series_rels_books_fk" FOREIGN KEY ("books_id") REFERENCES "public"."books"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "recordings" ADD CONSTRAINT "recordings_series_id_recording_series_id_fk" FOREIGN KEY ("series_id") REFERENCES "public"."recording_series"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "recording_series__order_idx" ON "recording_series" USING btree ("_order");
  CREATE UNIQUE INDEX "recording_series_slug_idx" ON "recording_series" USING btree ("slug");
  CREATE INDEX "recording_series_updated_at_idx" ON "recording_series" USING btree ("updated_at");
  CREATE INDEX "recording_series_created_at_idx" ON "recording_series" USING btree ("created_at");
  CREATE INDEX "recording_series_rels_order_idx" ON "recording_series_rels" USING btree ("order");
  CREATE INDEX "recording_series_rels_parent_idx" ON "recording_series_rels" USING btree ("parent_id");
  CREATE INDEX "recording_series_rels_path_idx" ON "recording_series_rels" USING btree ("path");
  CREATE INDEX "recording_series_rels_books_id_idx" ON "recording_series_rels" USING btree ("books_id");
  CREATE INDEX "recordings__recordings_recordings_order_idx" ON "recordings" USING btree ("_recordings_recordings_order");
  CREATE INDEX "recordings_series_idx" ON "recordings" USING btree ("series_id");
  CREATE UNIQUE INDEX "recordings_legacy_path_idx" ON "recordings" USING btree ("legacy_path");
  CREATE INDEX "recordings_updated_at_idx" ON "recordings" USING btree ("updated_at");
  CREATE INDEX "recordings_created_at_idx" ON "recordings" USING btree ("created_at");
  CREATE UNIQUE INDEX "recordings_filename_idx" ON "recordings" USING btree ("filename");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_recording_series_fk" FOREIGN KEY ("recording_series_id") REFERENCES "public"."recording_series"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_recordings_fk" FOREIGN KEY ("recordings_id") REFERENCES "public"."recordings"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_recording_series_id_idx" ON "payload_locked_documents_rels" USING btree ("recording_series_id");
  CREATE INDEX "payload_locked_documents_rels_recordings_id_idx" ON "payload_locked_documents_rels" USING btree ("recordings_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "recording_series" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "recording_series_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "recordings" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "recording_series" CASCADE;
  DROP TABLE "recording_series_rels" CASCADE;
  DROP TABLE "recordings" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_recording_series_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_recordings_fk";
  
  DROP INDEX "payload_locked_documents_rels_recording_series_id_idx";
  DROP INDEX "payload_locked_documents_rels_recordings_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "recording_series_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "recordings_id";
  DROP TYPE "public"."enum_recording_series_language";
  DROP TYPE "public"."enum_recording_series_topic";`)
}
