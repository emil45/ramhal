<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Ramhal

Website, catalogue and admin for מכון רמח״ל (Machon Ramhal), the institute that publishes and teaches
the Ramhal (Rabbi Moshe Chaim Luzzatto, 1707–1746). Next.js 16 + Payload 3 + PostgreSQL, one app, one
repo. A book page presents a *work* (text, sources, the כתר מרדכי commentary), not a SKU.

## Non-negotiables

- **One catalogue, one content model, three languages.** Hebrew at `/`, `/en`, `/fr`. Never clone
  content, a page or a field per language or currency; currency and shipping resolve at checkout.
- **RTL-first.** Logical CSS only (`ms-`, `ps-`, `start-`, `text-start`), never `ml-`/`left-`.
- **One admin persona, Hebrew-only admin UI.** The Rav never uses the system; his son runs it. Every
  label an editor sees must be Hebrew.
- **`APP_ENV`** (`development` | `demo` | `production`, required) says which deployment this is;
  **`NODE_ENV`** only says how the build is optimised. Never gate behaviour on `NODE_ENV`. `demo`
  is the deployment that uses the mock payment provider, whose screens carry their own notice. `APP_ENV` must be set for `next build`; the server refuses to start under
  a different one. The mock payment provider is refused under `production`.
- **Claims about production come from the live URL** or from `GET /api/diagnostics` (public, narrow:
  `appEnv`, `builtForAppEnv`, `latestMigration`, `backup`, `database.fingerprint`) — never from a
  database tool connection alone.
- **No service may ever charge money.** Neon free stops at its limits; Cloudflare R2
  has no cap, so nothing may depend on R2 Infrequent Access and the audio archive stays under 10 GB
  or is decided separately. Decided 2026-11-29: the recorded lessons (`recordings/` in `ramhal-media`,
  about 19 GB at 48 kbps mono) are the one deliberate exception, paid R2 Standard storage at roughly
  $0.15 a month on the account owner's card. Decided 2026-12-30: the Cloudflare Workers plan, $5 a month, is the
  second. Anything else that would push R2 past 10 GB is a new decision.

## Code rules

The code is handed to a human developer who has never seen it; that bar is above cleverness and speed.

- Business logic is pure functions under `src/lib/`, independent of Next.js and Payload, testable
  without booting either. Framework code calls it. `src/lib/` is grouped by domain (`admin`, `auth`,
  `books`, `content`, `courses`, `locale`, `payment`, `platform`, `shop`); tests sit beside their
  subject; a new module goes in the folder whose domain it belongs to, not in `src/lib/` itself.
- One responsibility per file. No abstraction before three real cases; extract on the third copy.
- No `any`, no `as` casts to silence the compiler; derive types from the Payload schema.
- Full words, no abbreviations. Comments explain WHY, never what, and never name a task. Delete a
  comment rather than let it go stale.
- No swallowing try/catch, dead or commented-out code, unused imports, stray `console.log`, magic
  numbers or inline strings that mean something. Match the conventions already in the repo.
- Tests for anything with rules (shipping, currency, locale fallback, slugs), describing behaviour.
  Not UI.
- Commits: small, single-purpose, conventional. Work on `main`, push at the end. Never force-push or
  rewrite published history; undo with `git revert`.
- Nothing is committed that fails `npx tsc --noEmit`, `npm run lint`, `npm test` or `npm run build`.

## Running it

Local PostgreSQL 18 (`ramhal`, `ramhal_test`); Neon holds production only. Only the deployed site,
`npm run deploy`, the backup job and a deliberate production one-off connect to it: Neon's free plan meters transfer for the
whole project (5 GB a month; the database is ~40 MB) and it was exhausted once by builds and tests
running against it, which took the live site down. `vitest.setup.ts` refuses a Neon `TEST_DATABASE_URI`; Payload's config refuses a Neon
`DATABASE_URI` under `APP_ENV=development` unless a one-off sets the override below.

1. `brew install postgresql@18` (keg-only: put `/opt/homebrew/opt/postgresql@18/bin` on `PATH`),
   `createdb ramhal && createdb ramhal_test`.
2. `cp .env.example .env`, fill it in (`BACKUP_S3_*` is a read-only R2 credential).
3. `npm ci`, `npm run db:restore-local` (restores the newest production dump into both databases,
   truncates customer and order data), `npm run db:migrate`, `npm run dev`.

Local data is as fresh as the newest dump: the `database-backup` workflow (`.github/workflows/`) dumps
production every second day, or run it now with `gh workflow run backup.yml`, then re-run
`npm run db:restore-local`. Run that after any production content change an integration test depends
on. `npm run check` runs everything a commit needs.

`npm run seed` is repeatable and never overwrites an editor's values.

**Deploying.** The site is the Cloudflare Worker `ramhal` in the account "Ramhal" (`wrangler.jsonc`,
`open-next.config.ts`; the rendered pages are cached in R2 and D1). Merging to `main` publishes nothing:
`npm run deploy` publishes the current commit. It applies migrations to production, builds a fresh copy
of the commit and uploads it. It needs the Cloudflare login kept apart in `~/.config/ramhal-cloudflare`
(`XDG_CONFIG_HOME=~/.config/ramhal-cloudflare npx wrangler login`). `scripts/split-worker.mjs`, which
wrangler runs before an upload, keeps Next.js and Payload out of the Worker's entry, so that a picture or a
stored page is answered without loading them; nothing `worker.mjs` imports may pull them back in. On the Worker each request
has its own small database pool (`requestScopedPool.ts`): opening a connection to Neon takes about 60 ms, so never go
back to one per query. With a `HYPERDRIVE` binding in `wrangler.jsonc` those connections come from Cloudflare's own pool,
whose query cache must stay off, or a page shows old data after a save; without it they go to `DATABASE_URI`. Settings that are not secret are
`vars` in `wrangler.jsonc`; secrets are set with `wrangler secret put` and cannot be read back. Undo a bad
deployment with `wrangler rollback`, which does not undo a migration. Every publish stores a full copy of the pages in the
R2 bucket `ramhal-next-cache`; the deploy ends by deleting all but the last two (`scripts/delete-old-page-copies.mjs`). A
rollback further back still works, and its pages are rendered again as visitors come.

The main address is `https://www.ramhal.com` (`SERVER_URL`). `ramhal.com` and `ramhal.ramhal.workers.dev` serve the
same site: a payment or an admin sign-in returns to the address it began on (`src/lib/platform/siteAddress.ts`,
`src/lib/auth/signInAddress.ts`). An address where editors sign in must be a redirect URI of the Google client.

`next dev` cannot render admin pages with a Lexical `richText` field (blank screen); check them with
`next build && next start`.

**Migrations** are the only schema writer in every environment (`push: false`). Change the collection,
`npm run migrate:create -- name` (routed through a Next dev route because Payload's CLI cannot load
this config under Node: `ERR_REQUIRE_ASYNC_MODULE`), read the generated migration, `npm run db:migrate`.

## Admin

The admin's frame is ours, not Payload's: the menu, search and phone tab bar are in
`src/components/admin/shell/`, and the styles in `src/app/(payload)/admin-{theme,shell,dashboard,lists,documents}.css`.
A new collection or global appears in the menu by itself, under its `admin.group`; give it an icon in
`DestinationIcon.tsx`. Everyday work is in Hebrew: English and French content is reached only through
׳תרגום׳ on an item (`TranslationMenu`), so link to forms with `inHebrew()`. Check every change at phone
width too.

A form opened before a publish can still be saved but no longer refreshes itself, so `NewVersionNotice` asks the
editor to reload once the `x-site-version` header (`next.config.ts`) names another build. The same small request keeps
the server started while an editor works.

## Content and storefront

- **Saving in `/admin` is publishing**; no drafts, no visibility windows. Every content page is cached
  until an editor changes something; there are no revalidation timers. Any save or delete outside
  users, carts, orders, payment events and mock sessions runs `revalidateStorefront`, which marks the
  whole storefront stale (deferred with `after()` until the transaction commits). An announcement or event marks only the
  homepage (`revalidateHomepage`), so showing news on another page means changing its hook; adding a picture marks
  nothing. A Payload write
  outside a Next request (seed, import, one-off, test) must pass `context:
  SKIP_STOREFRONT_REVALIDATION` or the hook throws.
- Only the visitor's own pages (cart, checkout, order, mock payment), admin and the API render per
  request.
- **Robots must not wake the database**: Neon's free hours are limited. The middleware answers an address no page can
  have, and `/cart` without a cart, with one stored page each (`src/lib/locale/storedPageFor.ts`). A new page must be
  added to `isPossiblePage` (`routes.ts`), or it answers "not found". A new file in
  `public/` is added to the middleware's `matcher`. Nothing in the shared header or footer may ask the
  server on every page.
- **The cart is a cookie**, `ramhal_cart` (`src/lib/shop/cartCookie.ts`): book ids, colour ids and copies, never titles or
  prices. The visitor can write anything into it, so it is checked on every read. Only `/api/cart` changes it: a Server
  Action that sets a cookie makes Next.js render the whole page again from the database. The cart page, its header and
  footer included, reads the shop from values saved until an editor's next save (`savedUntilEdit`); the checkout and
  `placeOrder` read the database. The `carts` table only serves carts from before 2027 (`legacyCart.ts`).
- **Homepage visibility is manual**: an announcement or event stays until deleted. A recurring
  schedule and a dated event are different models, never one type with an optional date.
- **The timetable** (׳לוח זמנים׳, `schedule`): the days of a lesson are picked, never typed, and `formatLessonDays`
  (`src/lib/content/lessonDays.ts`) writes them in each language. A lesson or prayer without a name in a language is left
  out there. The old text column `days` stays, unused, so the version before this can be rolled back to.
- **Contact details live in ׳הגדרות האתר׳** (`siteSettings.contact`): the footer and `/contact` read them, hours included,
  as free text per language. Each of `morePhones` has its own WhatsApp tick,
  which puts a button beside that number. "Contact us" links go to
  `/contact`, never to a bare `mailto:`, which does nothing on a computer with no mail program.
- **The logo, its size and the menu's names** are the editor's, in ׳לוגו ותפריט עליון׳ (`siteHeader`): with no uploaded
  logo the site shows `public/logo.png` (`resolveSiteLogo`); one size for the whole site, names per language, and an empty name shows the site's own from `dictionary.ts` (`resolveMenuNames`). Which pages
  the menu holds stays in `Header`. Names that do not fit one line share two, so check a header change in French at 1280px.
- **The words that open the homepage** are the editor's, in ׳כותרת דף הבית׳ (`homePage`), with the same rule: an empty
  field shows the site's own from `dictionary.ts` (`resolveHomeOpening`). The introduction (`tagline`) is one text for the
  homepage, the footer, search results and shared links.
- **News is words plus a picture**: an announcement's or event's hour, day, place and phone are fields, set
  as real text in all three languages. `artwork` (׳תמונת רקע׳) is a photograph without lettering and fills the
  stage; `image` (׳מודעה׳) is a finished poster, shown whole and only when there is no artwork. The editor sees
  one picture box for both (`NewsPictureField`). Each language has its own picture; one without any shows the whole
  Hebrew set, never a mix (`src/lib/content/newsPictures.ts`). Only the date, hour, phone and link address are shared.
  The old picture columns on `announcements` and `events` stay, unused, so the version before this can be rolled back to.
- **News words never fall back to Hebrew**: an announcement or event is on a language's homepage only when its title is
  written in that language (`src/lib/content/homeStream.ts`). With none, the page opens without the stage.
- **Language is a field** (`books.bookLanguage`), never a category. The shop opens on books in the site's
  own language; a bilingual edition counts under each of its languages (`isInLanguage`). The category filter shows only once
  two real categories exist.
- **Publisher is a field** (`books.fromInstitute`, default on). The shop has two shelves, the institute's
  own books and other publishers' (`shelfOf`, `src/lib/books/catalogueView.ts`); the shelf tabs show only
  once both hold a book. The name of another publisher goes in `publisherName`.
- **Out of stock hides a book.** `books.inStock` off removes it from every list on the site; its own page still
  opens for old links, says so, and cannot be ordered (`IN_STOCK`, `src/lib/books/booksData.ts`).
- **One price per book, in shekels** (`books.price`), for the book alone. Dollars and euros are worked out
  from it at the saved rates (׳שערי מטבע׳, `exchangeRates`) and rounded up to a whole unit (`bookPrices`,
  `src/lib/shop/bookPrices.ts`). Never store a price per currency. A book with no price is shown, not sold.
  An order keeps its own amounts and the rate it was placed at. The old `books_prices` and
  `shipping_settings*` tables stay in the database, unused, so the version before this can be rolled back to.
- **A sale is display only.** `priceBeforeSale` is shown crossed out beside `price`, which is
  always what the cart and the order charge (`selectSale`, `src/lib/shop/salePrice.ts`). `markedNew`
  shows a "new" label until an editor unticks it, puts the book first in the shop's default order and
  leads the homepage’s ׳מן הקטלוג׳ shelf (`sortCatalogue`, `selectHomeBooks`).
  `featuredOnHomepage` (׳מוצג בדף הבית׳) places an editor’s selections after new books and before
  the remaining language-appropriate catalogue. Neither mark overrides currency availability.
- **`www.ramhal.com` is the catalogue authority**; the importer refuses any book without a
  Hebrew-domain source. Legacy articles and essays are deliberately not migrated (client confirmation
  pending).
- **Images**: anything an editor might change lives in the Payload Media collection (R2 bucket
  `ramhal-media` when the six `S3_*` variables are set, `media/` locally; `S3_PUBLIC_URL` alone is
  read-only mode). `public/` holds brand furniture only (logo, emblem). Upload to Media, never commit
  an image. Video stays on YouTube. Resized pictures are kept in Cloudflare's cache by the Worker's entry,
  `worker.mjs` (`src/lib/platform/resizedImageCache.ts`); the adapter itself never stores them. Cloudflare resizes 5,000 different
  picture and width pairs a month for free and then refuses new ones, so the widths in `next.config.ts` are few.
- **Shared links** (WhatsApp and the like): the locale layout gives every page a title, text and the institute's
  card (`public/brand/share-<locale>.jpg`, 1200×630); a page with its own picture passes it to `shareCard`. The
  Worker's entry turns such a picture into a landscape JPEG (`src/lib/platform/sharePicture.ts`), which `next start`
  does not do.
- **Search engines**: `/sitemap.xml` and `/robots.txt` come from `src/lib/locale/sitemap.ts`. Books and recorded
  series join the sitemap by themselves; a new fixed page is added to `CONTENT_PAGES` there.
  Each public page also names its main address and its other languages in its metadata (`pageAddresses`).
  A book page gives its price to search engines too, only where it can be ordered (`bookData`).
- **Prices and totals are computed server-side**; an order snapshots the price paid. Payment status
  and fulfilment status are separate. Payments sit behind `src/lib/payment/paymentProvider.ts`
  (`mock`, `paypal`, `grow`); `confirmPayment` asks the gateway, never trusts a return URL. Each order picks its provider
  (`choosePaymentProvider.ts`): Grow, through Make (`docs/grow-make-scenarios.md`), for shekel orders to Israel from an
  Israeli mobile; PayPal for the rest. Shipping is a line
  of its own, never part of a book's price (׳מחירי משלוח׳, `shippingRates`; `deliveryOptions`, `src/lib/shop/shipping.ts`).
  In Israel the customer picks registered mail, a courier or free pickup, each at one price per order; registered mail is
  free when the books alone come to more than the saved threshold. Abroad it is by country and number of books, never free,
  and closed in every language until `abroad.isOpen` is ticked. The rates there are a draft until the institute sets them.
- **A paid order is emailed** to the contact address in ׳הגדרות האתר׳ (`src/lib/shop/announceNewOrder.ts`), once, when its
  payment is confirmed; an unpaid checkout sends nothing. Cloudflare Email Service sends it from `orders.ramhal.com`, a
  subdomain of its own because the institute's mailboxes on `ramhal.com` are at another company: never turn on Email
  Routing or change the MX of `ramhal.com`. The Workers plan includes 3,000 emails a month. A failure is only logged.
- **Robots at the checkout**: Cloudflare Turnstile (free, widget `ramhal-checkout`) must pass before an order is created
  (`src/lib/shop/botCheck.ts`). Both its keys are Worker secrets, set or removed in one step with
  `wrangler secret bulk`, because the checkout fails while only one is set; with neither the check is off. A fault at
  Cloudflare lets the order through and is logged. The Worker's entry also refuses an address that sends over 60 forms a minute
  (`submissionLimit.ts`). Never turn on Bot Fight Mode: it cannot be told to spare the payment notices from Make and PayPal.
- **A live stream opens a small window by itself** at the top right of every page but the cart to the receipt
  (`LiveStreamWindow`). Open pages ask `/api/live-stream` every two minutes; the Worker's entry answers it without the server
  or the database, and asks YouTube at most once a minute (`src/lib/platform/liveStreamAnswer.ts`), within the free daily
  allowance. It needs the Worker secret `YOUTUBE_API_KEY`; without it no stream is shown. `next dev` never shows it.
- **Online ordering is open per language** (`src/lib/shop/onlineOrdering.ts`): closed in English and French until
  shipping abroad is priced. The pages show a contact line instead, and `/api/cart` and `placeOrder` refuse too.
- **Search**: Postgres full-text with a custom Hebrew configuration plus `pg_trgm`.
- **Legacy URLs**: only `ramhal.com` (apex and `www`) redirects; `enramhal.com` and `frramhal.com` are
  retired. `src/lib/locale/legacyRedirects.json` is generated — run `npm run redirects:generate` after a
  slug change, catalogue import or editing `scripts/legacy-redirects/pageEquivalences.mjs`, and commit
  it. Unmatched legacy URLs get an honest 404, never a blanket redirect home.
- **Auth**: Google sign-in only, gated by `ADMIN_ALLOWED_EMAILS`; no password login. Every request asks again whether the
  user still exists and is still listed (`src/lib/auth/adminSession.ts`), so removing either ends an open session.
- **HTTPS and security headers** are added by the Worker's entry (`src/lib/platform/secureTransport.ts`), not by
  `next start`. Run `wrangler dev` with `--local-protocol https`, or it redirects forever. There is no GraphQL API.

### Design

Reference: a well-made printed sefer. Warm paper, one ink, brass rules. Tokens are in
`src/app/(frontend)/globals.css`; use the existing utilities.

- Colour: dark ink for headings and body text, `teal #00707C` for actions, and
  `teal-deep #004F58` for the masthead wordmark, prices and the footer ground. Use ivory for
  reading, warmer paper around book photography, and a light tint of teal for teaching.
  `gold #B08D42` is for fine rules and ornaments, with `gold-ink` when a detail needs text.
  Keep the strongest colours in the original photography and reserve `destructive` red for errors.
- The news stage that opens the homepage (`NewsShowcase`) is the one bold exception: ivory words on flat
  `teal-deep` beside a full-bleed photograph, with drifting motes of light, moving to the next item every seven seconds until the visitor picks one. Keep it the only one.
- Forbidden: other dark heroes, decorative gradients, glass/blur, big rounded soft-shadow cards, anything
  that reads as a SaaS landing page.
- Type: IBM Plex Sans Hebrew for everything, titles, UI and text, chosen by the owner after trying
  serif titles; the admin keeps Assistant. Use `type-display|title|heading|subheading|prose`,
  never ad-hoc `text-2xl font-medium`. Headings are
  weight 500, never bold; no letter-spacing on Hebrew. On shadcn `CardTitle`/`EmptyTitle`/`FieldLegend`
  write the utility with a trailing `!`.
- Layout: `page-container`, `py-12` between sections, 4px scale, radius `0.25rem`. `SectionHeading`
  is the only way to head a section or page.
- Covers (`src/lib/books/cover.ts`, `CoverFrame`, `TypographicCover`): every book stands on one
  `paper-deep` shelf tile at 2:3, with no border or inner frame, so the book is as large as the tile
  allows. Photographs fill it `object-contain` (they were shot on that same ground). A book with no
  photograph is drawn as a book on the shelf; its rule colour says which shelf (teal Hebrew, gold
  French, deep teal English, dark gold siddurim).
- Marks on a book (`BookBadges`) come from the books themselves, never a coloured sticker: "new" is a
  `teal-deep` ribbon bookmark hanging from the top edge, "sale" a round `gold` seal lettered in ink.
- **No raw `<input>`, `<select>` or `<button>`** in `src/components/storefront/` or
  `src/app/(frontend)/`; use `src/components/ui/`. `grep -rn "<input\|<select\|<button"
  src/components/storefront "src/app/(frontend)"` must print nothing. Every field has a visible label.
- The catalogue loads once and filters client-side, paged at 20.

## Platform access

One env file, `.env` (gitignored; template `.env.example`). It holds the app's local config and the
credentials Claude Code uses for the platforms. Next.js loads it; the platform CLIs do not, so run them
as `scripts/ops.sh <command>`. `npm run ops:check` tests every credential.

| Platform | Variables | Use |
|---|---|---|
| Neon (project `lucky-field-60207292`, org `org-jolly-mouse-94761855`) | `NEON_API_KEY`, `NEON_PROJECT_ID` | `scripts/ops.sh neon … --project-id "$NEON_PROJECT_ID"`: production connection string, branches, restore |
| Cloudflare account | `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` | R2 bucket administration only (token `ramhal-claude-r2-admin`, permission Workers R2 Storage Write; it cannot create tokens) |
| Cloudflare Worker `ramhal` | wrangler login in `~/.config/ramhal-cloudflare` | `npm run deploy`; `XDG_CONFIG_HOME=~/.config/ramhal-cloudflare npx wrangler …`: secrets, logs (`tail`), rollback |
| R2 `ramhal-media`, read-write | `R2_MEDIA_WRITE_ACCESS_KEY_ID`, `R2_MEDIA_WRITE_SECRET_ACCESS_KEY` | media one-offs (token `ramhal-claude-media-rw`, one bucket only) |
| GitHub | `gh` login (keyring) | secrets, workflows, CI |

A media one-off maps the write key onto the names the app reads, on its own command line:
`S3_BUCKET=ramhal-media S3_ENDPOINT=https://$CLOUDFLARE_ACCOUNT_ID.r2.cloudflarestorage.com
S3_REGION=auto S3_ACCESS_KEY_ID=$R2_MEDIA_WRITE_ACCESS_KEY_ID S3_SECRET_ACCESS_KEY=$R2_MEDIA_WRITE_SECRET_ACCESS_KEY
scripts/ops.sh npx vite-node …`. Never name the write key `S3_*` in `.env`: local development would
then write to production media.

Rules: least privilege, one scoped token per platform, never an all-access one. Roll a token by creating
the new one first, then revoking the old. Never print, log or commit a credential, and never echo
`.env`. When a command's output might contain a secret, capture it into a file or variable instead.

## Production operations

**Locked out of `/admin`.** Google error: check OAuth client `ramhal-admin` in Google Cloud project
`machon-ramhal` (redirect URIs must include the live domain) and `GOOGLE_CLIENT_ID`/`SECRET` on the Worker.
Signs in but bounces: the `users` row is missing. Another admin can add it in Users; if the table is
empty, insert directly (`INSERT INTO users (email, role) VALUES ('x@y.z', 'admin');`) and make sure
the email is in `ADMIN_ALLOWED_EMAILS`. The Worker needs `DATABASE_URI`, `GOOGLE_CLIENT_ID`,
`GOOGLE_CLIENT_SECRET`, `SERVER_URL` (no trailing slash) and `ADMIN_ALLOWED_EMAILS`, or the site will
not start. `SERVER_URL` is in `wrangler.jsonc`; the others are Worker secrets.

**Restoring data.** Neon point-in-time restore (production branch, Branches → Restore) reaches back at
most 6 hours on the free plan. Older: the `pg_dump` files in the private R2 bucket
`ramhal-backups` (`ramhal-<UTC timestamp>.sql.gz`, every second day, kept 14 days, written by the
`database-backup` workflow; `/api/diagnostics` reports the newest one's age and the `restore-drill`
workflow proves it restores). Restore into a throwaway database, never the live one: create role `neondb_owner
NOLOGIN`, then `gunzip -c dump | psql db -v ON_ERROR_STOP=1`. `npm run db:restore-local` does this
for the local databases. Never restore into Neon without checking the result first.

**Production fingerprint.** `database.fingerprint` is a hash of the host: pooled
`ep-red-tree-b19ry3lo-pooler…` is `2c951382a7f8`, the same endpoint unpooled is `5f4bb4452fb2`.

**One-off script against production** (commit it under `scripts/one-off/<date>-<what>.ts` with the
run date in its header, never rerun it; delete old ones, `git log -- scripts/one-off` keeps the record):

1. Get the string with `scripts/ops.sh neon connection-string production --project-id "$NEON_PROJECT_ID"`
   (unpooled). Never put it in `.env` or a shell profile.
2. Dry run first, `--apply` second. Print and check the fingerprint before writing.
   ```sh
   scripts/ops.sh env ALLOW_PRODUCTION_ONE_OFF=TASK-<n> DATABASE_URI="<string>" APP_ENV=development \
     npx vite-node -c vitest.config.ts --options.deps.inline=payload-oauth2 scripts/one-off/<file>.ts
   ```
   `ops.sh` loads `.env` after the shell's own variables, so the production `DATABASE_URI` must be set
   by `env` after it, or the local one silently wins. The override value must match `TASK-<number>`
   (`src/lib/platform/refuseProductionDatabase.ts`). New scripts must set
   `SKIP_STOREFRONT_REVALIDATION`, which also means the live pages stay stale until a deployment or an
   editor's save in `/admin` marks them stale.

**R2 tokens** (Cloudflare → My Profile → API Tokens → Roll; S3 secret is `sha256(token value)` in
hex): `ramhal-claude-media-rw` → the Worker's `S3_*` and local `R2_MEDIA_WRITE_*`; `ramhal-backup-rw` → GitHub `BACKUP_WRITER_S3_*`;
`ramhal-backup-ro` → the Worker, GitHub and local `BACKUP_S3_*`. CORS: `infrastructure/r2/`. The admin sends pictures straight to the bucket, so a header Payload
adds to that upload must be allowed there first: `npx wrangler r2 bucket cors set ramhal-media --file infrastructure/r2/media-bucket-cors.json`.

**Updating Payload.** All `payload` and `@payloadcms/*` packages are pinned to one exact version and move together, with the
`lexical` version it names. npm cannot move them past each other's peer rules: take their entries out of `package-lock.json`
first. Then `npm run migrate:create`, because an update may add columns, and try an upload with the `S3_*` variables set.
