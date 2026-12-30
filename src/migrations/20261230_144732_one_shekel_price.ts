import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'
import { sql } from '@payloadcms/db-postgres'

/**
 * Books and shipping move from three prices each (shekels, dollars, euros) to
 * one in shekels. The old tables, books_prices and shipping_settings*, are kept
 * on purpose and no longer read or written: the previous version of the site
 * still works from them, so going back is `wrangler rollback` and nothing else.
 * Drop them in a later migration once that is no longer wanted.
 */

type StartingZone = {
  name: string
  countries: string[]
  /** [up to how many books, shekels] */
  bookCountPrices: [number, number][]
}

// Starting values, which an editor changes under ׳מחירי משלוח׳. The prices in Israel are the institute's own.
const REGISTERED_MAIL_PRICE = 35
const COURIER_PRICE = 70
const FREE_REGISTERED_MAIL_ABOVE = 500

// A draft: orders abroad stay closed until the institute sets its own prices. These follow Israel Post's counter
// prices of August 2026, rounded up to ₪5, for books of about 600 grams.
const STARTING_ZONES_ABROAD: StartingZone[] = [
  {
    name: 'אירופה',
    countries: ['FR', 'BE', 'CH', 'DE', 'IT', 'ES', 'NL', 'AT', 'GB', 'PT', 'LU'],
    bookCountPrices: [[1, 45], [2, 65], [3, 85], [5, 200], [10, 390]],
  },
  {
    name: 'ארצות הברית',
    countries: ['US'],
    bookCountPrices: [[1, 65], [2, 100], [3, 125], [5, 255], [10, 665]],
  },
  {
    name: 'שאר העולם',
    countries: ['CA', 'AU', 'ZA', 'BR', 'MX'],
    bookCountPrices: [[1, 65], [2, 110], [3, 150], [5, 265], [10, 675]],
  },
]

async function insertShippingRates(db: MigrateUpArgs['db']): Promise<void> {
  const { rows } = await db.execute(sql`
    INSERT INTO "shipping_rates" ("israel_registered_mail_price", "israel_courier_price", "israel_free_registered_mail_above", "abroad_is_open", "updated_at", "created_at")
    VALUES (${REGISTERED_MAIL_PRICE}, ${COURIER_PRICE}, ${FREE_REGISTERED_MAIL_ABOVE}, false, now(), now()) RETURNING "id"`)
  const settingsId = rows[0].id

  for (const [zoneIndex, zone] of STARTING_ZONES_ABROAD.entries()) {
    const zoneId = `starting-zone-${zoneIndex + 1}`
    await db.execute(sql`
      INSERT INTO "shipping_rates_abroad_zones" ("_order", "_parent_id", "id", "name")
      VALUES (${zoneIndex + 1}, ${settingsId}, ${zoneId}, ${zone.name})`)

    for (const [index, country] of zone.countries.entries()) {
      await db.execute(sql`
        INSERT INTO "shipping_rates_texts" ("order", "parent_id", "path", "text")
        VALUES (${index + 1}, ${settingsId}, ${`abroad.zones.${zoneIndex}.countries`}, ${country})`)
    }
    for (const [index, [upToBooks, price]] of zone.bookCountPrices.entries()) {
      await db.execute(sql`
        INSERT INTO "shipping_rates_abroad_zones_book_count_prices" ("_order", "_parent_id", "id", "up_to_books", "price")
        VALUES (${index + 1}, ${zoneId}, ${`${zoneId}-${index + 1}`}, ${upToBooks}, ${price})`)
    }
  }
}

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_orders_delivery_method" AS ENUM('registeredMail', 'courier', 'pickup', 'airmail');
  CREATE TABLE "shipping_rates_abroad_zones_book_count_prices" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"up_to_books" numeric NOT NULL,
  	"price" numeric NOT NULL
  );
  
  CREATE TABLE "shipping_rates_abroad_zones" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL
  );
  
  CREATE TABLE "shipping_rates" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"israel_registered_mail_price" numeric NOT NULL,
  	"israel_courier_price" numeric NOT NULL,
  	"israel_free_registered_mail_above" numeric,
  	"abroad_is_open" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "shipping_rates_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "exchange_rates" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"usd" numeric NOT NULL,
  	"eur" numeric NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "orders" ADD COLUMN "exchange_rate" numeric;
  ALTER TABLE "orders" ADD COLUMN "delivery_method" "enum_orders_delivery_method";
  ALTER TABLE "books" ADD COLUMN "price" numeric;
  ALTER TABLE "books" ADD COLUMN "price_before_sale" numeric;
  ALTER TABLE "shipping_rates_abroad_zones_book_count_prices" ADD CONSTRAINT "shipping_rates_abroad_zones_book_count_prices_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."shipping_rates_abroad_zones"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shipping_rates_abroad_zones" ADD CONSTRAINT "shipping_rates_abroad_zones_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."shipping_rates"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shipping_rates_texts" ADD CONSTRAINT "shipping_rates_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."shipping_rates"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "shipping_rates_abroad_zones_book_count_prices_order_idx" ON "shipping_rates_abroad_zones_book_count_prices" USING btree ("_order");
  CREATE INDEX "shipping_rates_abroad_zones_book_count_prices_parent_id_idx" ON "shipping_rates_abroad_zones_book_count_prices" USING btree ("_parent_id");
  CREATE INDEX "shipping_rates_abroad_zones_order_idx" ON "shipping_rates_abroad_zones" USING btree ("_order");
  CREATE INDEX "shipping_rates_abroad_zones_parent_id_idx" ON "shipping_rates_abroad_zones" USING btree ("_parent_id");
  CREATE INDEX "shipping_rates_texts_order_parent" ON "shipping_rates_texts" USING btree ("order","parent_id");

  -- The shekel price each book already has becomes its one price. Zero never
  -- meant free, only "no price", which is now an empty field.
  UPDATE "books" SET "price" = NULLIF("old"."amount", 0), "price_before_sale" = "old"."compare_at_amount"
    FROM "books_prices" AS "old"
    WHERE "old"."_parent_id" = "books"."id" AND "old"."currency" = 'ILS';

  -- Bank of Israel representative rates of 29 December 2026.
  INSERT INTO "exchange_rates" ("usd", "eur", "updated_at", "created_at") VALUES (3.32, 3.54, now(), now());`)

  await insertShippingRates(db)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  DROP TABLE "shipping_rates_abroad_zones_book_count_prices" CASCADE;
  DROP TABLE "shipping_rates_abroad_zones" CASCADE;
  DROP TABLE "shipping_rates" CASCADE;
  DROP TABLE "shipping_rates_texts" CASCADE;
  DROP TABLE "exchange_rates" CASCADE;
  ALTER TABLE "orders" DROP COLUMN "exchange_rate";
  ALTER TABLE "orders" DROP COLUMN "delivery_method";
  ALTER TABLE "books" DROP COLUMN "price";
  ALTER TABLE "books" DROP COLUMN "price_before_sale";
  DROP TYPE "public"."enum_orders_delivery_method";`)
}
