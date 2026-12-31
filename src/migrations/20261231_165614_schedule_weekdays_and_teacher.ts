import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'
import { sql } from '@payloadcms/db-postgres'

/**
 * The days of a lesson move from free text to days an editor picks, and its teacher from brackets at the end of the title
 * to a field of its own. Both are read out of the Hebrew text the lessons already have.
 *
 * The old `days` column is kept on purpose, no longer read or written, so that the previous version of the site still
 * starts after a `wrangler rollback`. Drop it in a later migration once that is no longer wanted.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_schedule_shiurim_weekdays" AS ENUM('sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'shabbat');
  CREATE TABLE "schedule_shiurim_weekdays" (
  	"order" integer NOT NULL,
  	"parent_id" varchar NOT NULL,
  	"value" "enum_schedule_shiurim_weekdays",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  ALTER TABLE "schedule_shiurim_locales" ADD COLUMN "teacher" varchar;
  ALTER TABLE "schedule_shiurim_weekdays" ADD CONSTRAINT "schedule_shiurim_weekdays_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."schedule_shiurim"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "schedule_shiurim_weekdays_order_idx" ON "schedule_shiurim_weekdays" USING btree ("order");
  CREATE INDEX "schedule_shiurim_weekdays_parent_idx" ON "schedule_shiurim_weekdays" USING btree ("parent_id");
  ALTER TABLE "schedule_shiurim_locales" ALTER COLUMN "days" DROP NOT NULL;`)

  // A day counts only as a letter with a geresh, or as שבת, so that the letters of other words are not taken for days.
  await db.execute(sql`
  INSERT INTO "schedule_shiurim_weekdays" ("order", "parent_id", "value")
  SELECT row_number() OVER (PARTITION BY lesson."_parent_id" ORDER BY weekday.position), lesson."_parent_id", weekday.value
  FROM "schedule_shiurim_locales" lesson
  CROSS JOIN unnest(enum_range(NULL::"enum_schedule_shiurim_weekdays"), ARRAY['א', 'ב', 'ג', 'ד', 'ה', 'ו', 'שבת'])
    WITH ORDINALITY AS weekday(value, name, position)
  LEFT JOIN LATERAL regexp_match(lesson."days", '([אבגדהו])[׳''’][[:space:]]*[-–][[:space:]]*([אבגדהו])[׳''’]') AS days_range(ends) ON true
  WHERE lesson."_locale" = 'he' AND (
    (weekday.name = 'שבת' AND lesson."days" LIKE '%שבת%')
    OR (weekday.name <> 'שבת' AND lesson."days" ~ (weekday.name || '[׳''’]'))
    OR weekday.position BETWEEN strpos('אבגדהו', days_range.ends[1]) AND strpos('אבגדהו', days_range.ends[2])
  );

  UPDATE "schedule_shiurim_locales"
  SET "teacher" = btrim(substring("title" from '[(][[:space:]]*(הרב[^()]*)[)][[:space:]]*$')),
      "title" = btrim(regexp_replace("title", '[(][[:space:]]*הרב[^()]*[)][[:space:]]*$', ''))
  WHERE "title" ~ '[(][[:space:]]*הרב[^()]*[)][[:space:]]*$';`)
}

/** Forgets the days picked since; a lesson added since has no text in the old column, so it gets an empty one. */
export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "schedule_shiurim_weekdays" CASCADE;
  UPDATE "schedule_shiurim_locales" SET "days" = '' WHERE "days" IS NULL;
  ALTER TABLE "schedule_shiurim_locales" ALTER COLUMN "days" SET NOT NULL;
  UPDATE "schedule_shiurim_locales" SET "title" = "title" || ' (' || "teacher" || ')' WHERE "teacher" IS NOT NULL;
  ALTER TABLE "schedule_shiurim_locales" DROP COLUMN "teacher";
  DROP TYPE "public"."enum_schedule_shiurim_weekdays";`)
}
