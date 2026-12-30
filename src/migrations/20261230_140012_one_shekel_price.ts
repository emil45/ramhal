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
  /** [up to grams, shekels] */
  weightPrices: [number, number][]
  allowPickup: boolean
  isDefault: boolean
}

const FREE_SHIPPING_FROM_BOOKS = 10
const DEFAULT_BOOK_WEIGHT_GRAMS = 600

// Starting values, which an editor changes under ׳מחירי משלוח׳. Israel keeps the ₪30 it charged before for up to
// 2 kg. Abroad they are Israel Post's counter prices of August 2026, each rounded up to ₪5: an airmail small packet
// up to 2 kg and an airmail parcel above it. Europe follows France's group up to 2 kg and the dearer British and
// German one above; the rest of the world follows its dearest country at each weight.
const STARTING_ZONES: StartingZone[] = [
  {
    name: 'ישראל',
    countries: ['IL'],
    weightPrices: [[2000, 30], [5000, 36], [10000, 42], [20000, 53]],
    allowPickup: true,
    isDefault: false,
  },
  {
    name: 'אירופה',
    countries: ['FR', 'BE', 'CH', 'DE', 'IT', 'ES', 'NL', 'AT', 'GB', 'PT', 'LU'],
    weightPrices: [[500, 40], [750, 45], [1000, 50], [1500, 65], [2000, 85], [3000, 200], [5000, 255], [10000, 390], [20000, 660]],
    allowPickup: false,
    isDefault: false,
  },
  {
    name: 'ארצות הברית',
    countries: ['US'],
    weightPrices: [[500, 50], [750, 65], [1000, 75], [1500, 100], [2000, 125], [3000, 255], [5000, 375], [10000, 665], [20000, 1245]],
    allowPickup: false,
    isDefault: false,
  },
  {
    name: 'שאר העולם',
    countries: ['CA', 'AU', 'ZA', 'BR', 'MX'],
    weightPrices: [[500, 55], [750, 65], [1000, 90], [1500, 110], [2000, 150], [3000, 265], [5000, 385], [10000, 675], [20000, 1255]],
    allowPickup: false,
    isDefault: true,
  },
]

async function insertShippingRates(db: MigrateUpArgs['db']): Promise<void> {
  const { rows } = await db.execute(sql`
    INSERT INTO "shipping_rates" ("default_book_weight_grams", "updated_at", "created_at")
    VALUES (${DEFAULT_BOOK_WEIGHT_GRAMS}, now(), now()) RETURNING "id"`)
  const settingsId = rows[0].id

  for (const [zoneIndex, zone] of STARTING_ZONES.entries()) {
    const zoneId = `starting-zone-${zoneIndex + 1}`
    await db.execute(sql`
      INSERT INTO "shipping_rates_zones" ("_order", "_parent_id", "id", "name", "free_above_units", "allow_pickup", "is_default")
      VALUES (${zoneIndex + 1}, ${settingsId}, ${zoneId}, ${zone.name}, ${FREE_SHIPPING_FROM_BOOKS}, ${zone.allowPickup}, ${zone.isDefault})`)

    for (const [index, country] of zone.countries.entries()) {
      await db.execute(sql`
        INSERT INTO "shipping_rates_texts" ("order", "parent_id", "path", "text")
        VALUES (${index + 1}, ${settingsId}, ${`zones.${zoneIndex}.countries`}, ${country})`)
    }
    for (const [index, [upToGrams, price]] of zone.weightPrices.entries()) {
      await db.execute(sql`
        INSERT INTO "shipping_rates_zones_weight_prices" ("_order", "_parent_id", "id", "up_to_grams", "price")
        VALUES (${index + 1}, ${zoneId}, ${`${zoneId}-${index + 1}`}, ${upToGrams}, ${price})`)
    }
  }
}

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "shipping_rates_zones_weight_prices" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"up_to_grams" numeric NOT NULL,
  	"price" numeric NOT NULL
  );
  
  CREATE TABLE "shipping_rates_zones" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"free_above_units" numeric,
  	"allow_pickup" boolean DEFAULT false,
  	"is_default" boolean DEFAULT false
  );
  
  CREATE TABLE "shipping_rates" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"default_book_weight_grams" numeric NOT NULL,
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
  ALTER TABLE "orders" ADD COLUMN "shipping_weight_grams" numeric;
  ALTER TABLE "books" ADD COLUMN "price" numeric;
  ALTER TABLE "books" ADD COLUMN "price_before_sale" numeric;
  ALTER TABLE "books" ADD COLUMN "weight_grams" numeric;
  ALTER TABLE "shipping_rates_zones_weight_prices" ADD CONSTRAINT "shipping_rates_zones_weight_prices_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."shipping_rates_zones"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shipping_rates_zones" ADD CONSTRAINT "shipping_rates_zones_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."shipping_rates"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "shipping_rates_texts" ADD CONSTRAINT "shipping_rates_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."shipping_rates"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "shipping_rates_zones_weight_prices_order_idx" ON "shipping_rates_zones_weight_prices" USING btree ("_order");
  CREATE INDEX "shipping_rates_zones_weight_prices_parent_id_idx" ON "shipping_rates_zones_weight_prices" USING btree ("_parent_id");
  CREATE INDEX "shipping_rates_zones_order_idx" ON "shipping_rates_zones" USING btree ("_order");
  CREATE INDEX "shipping_rates_zones_parent_id_idx" ON "shipping_rates_zones" USING btree ("_parent_id");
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
  DROP TABLE "shipping_rates_zones_weight_prices" CASCADE;
  DROP TABLE "shipping_rates_zones" CASCADE;
  DROP TABLE "shipping_rates_texts" CASCADE;
  DROP TABLE "shipping_rates" CASCADE;
  DROP TABLE "exchange_rates" CASCADE;
  ALTER TABLE "orders" DROP COLUMN "exchange_rate";
  ALTER TABLE "orders" DROP COLUMN "shipping_weight_grams";
  ALTER TABLE "books" DROP COLUMN "price";
  ALTER TABLE "books" DROP COLUMN "price_before_sale";
  ALTER TABLE "books" DROP COLUMN "weight_grams";`)
}
