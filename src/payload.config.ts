import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { s3Storage } from '@payloadcms/storage-s3'
import { he } from '@payloadcms/translations/languages/he'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildConfig } from 'payload'
import type { CollectionConfig, GlobalConfig } from 'payload'
import { defaultGetToken, OAuth2Plugin } from 'payload-oauth2'
import pg from 'pg'

const dirname = path.dirname(fileURLToPath(import.meta.url))

// Relative, extensioned imports below — not the `@/` alias used elsewhere in
// the app. Payload's CLI (migrate, generate:types) loads this file through a
// nested tsx worker that resolves modules with Node's own ESM algorithm, not
// Turbopack's, and does not follow tsconfig `paths`. See
// https://github.com/payloadcms/payload/issues/16684.
import { Announcements } from './collections/Announcements.ts'
import { Articles } from './collections/Articles.ts'
import { Books } from './collections/Books.ts'
import { Carts } from './collections/Carts.ts'
import { Categories } from './collections/Categories.ts'
import { Events } from './collections/Events.ts'
import { Lessons } from './collections/Lessons.ts'
import { Media } from './collections/Media.ts'
import { MockPaymentSessions } from './collections/MockPaymentSessions.ts'
import { Orders } from './collections/Orders.ts'
import { Pages } from './collections/Pages.ts'
import { PaymentEvents } from './collections/PaymentEvents.ts'
import { RecordingSeries } from './collections/RecordingSeries.ts'
import { RECORDINGS_PREFIX, Recordings } from './collections/Recordings.ts'
import { appendRecordingDownloadName } from './collections/hooks/setRecordingDownloadName.ts'
import { Series } from './collections/Series.ts'
import { Users } from './collections/Users.ts'
import { CoursesPage } from './globals/CoursesPage.ts'
import { ExchangeRates } from './globals/ExchangeRates.ts'
import { HomePage } from './globals/HomePage.ts'
import { Schedule } from './globals/Schedule.ts'
import { ShippingRates } from './globals/ShippingRates.ts'
import { SiteHeader } from './globals/SiteHeader.ts'
import { SiteSettings } from './globals/SiteSettings.ts'
import { getGoogleUserInfo, readGoogleSignInConfig } from './lib/auth/googleSignIn.ts'
import { readAppEnvironment } from './lib/platform/appEnvironment.ts'
import { requireEnv } from './lib/platform/env.ts'
import { hideApiUrl } from './lib/admin/hideApiUrl.ts'
import { showUnsavedChanges, showUnsavedChangesInGlobal } from './lib/admin/showUnsavedChanges.ts'
import { getPublicMediaUrl, readMediaStorageSettings } from './lib/platform/mediaStorage.ts'
import { assertDevelopmentDoesNotUseNeon, PRODUCTION_ONE_OFF_OVERRIDE } from './lib/platform/refuseProductionDatabase.ts'
import { currentDatabaseRequest, runsOnCloudflareWorkers } from './lib/platform/cloudflareWorkers.ts'
import { createRequestScopedPool } from './lib/platform/requestScopedPool.ts'
import { checkSessionsAgainstUsers } from './lib/auth/adminSession.ts'
import { signInCallbackUrl, signInOnEveryAddress } from './lib/auth/signInAddress.ts'
import { readServerUrl } from './lib/platform/serverUrl.ts'

// Payload has one global limit for files sent through the server. Covers and page
// images are a few hundred KB, so 10 MB caught unoptimised originals; a lecture
// at the speech encoding Recordings use is about 22 MB an hour, and the longest
// run past three hours. Deployed uploads go straight to the bucket (clientUploads
// below), so this limit governs local development and the import.
const UPLOAD_LIMIT_BYTES = 120 * 1024 * 1024

const mediaStorage = readMediaStorageSettings(process.env)
const writableMediaStorage = mediaStorage?.access === 'read-write' ? mediaStorage : null
const googleSignIn = readGoogleSignInConfig(process.env)

function storageForCollection(prefix?: string) {
  if (mediaStorage === null) return true
  return {
    disablePayloadAccessControl: true as const,
    prefix,
    generateFileURL: ({ filename, prefix: storedPrefix }: { filename: string; prefix?: string }) =>
      getPublicMediaUrl(mediaStorage.publicUrl, storedPrefix, filename),
  }
}
const serverUrl = readServerUrl()
const GOOGLE_STRATEGY_NAME = 'google'
const GOOGLE_TOKEN_ENDPOINT = 'https://oauth2.googleapis.com/token'

// The order here is the order of the admin navigation: Payload lists the groups
// in order of first appearance and the entries inside a group in array order.
// What the editor does every day comes first (orders, then announcements and
// events), the rarely-touched system collections last.
const collections: CollectionConfig[] = [
  Orders,
  Books,
  Announcements,
  Events,
  Series,
  RecordingSeries,
  Recordings,
  Lessons,
  Pages,
  Articles,
  Media,
  Categories,
  Users,
  PaymentEvents,
  Carts,
  MockPaymentSessions,
]
  .map(hideApiUrl)
  .map(showUnsavedChanges)

const globals: GlobalConfig[] = [HomePage, CoursesPage, Schedule, ShippingRates, ExchangeRates, SiteHeader, SiteSettings].map(hideApiUrl).map(showUnsavedChangesInGlobal)
const databaseUri = requireEnv('DATABASE_URI')

assertDevelopmentDoesNotUseNeon({
  appEnvironment: readAppEnvironment(),
  host: new URL(databaseUri).hostname,
  override: process.env[PRODUCTION_ONE_OFF_OVERRIDE],
})

export default buildConfig({
  admin: {
    user: Users.slug,
    // Without this, Payload defaults to the browser/OS colour-scheme
    // preference — confirmed live: this admin opened dark by default on a
    // machine with no cookie set yet, on a dark-mode OS. There is no config
    // for "default to light but stay togglable" in this Payload version
    // (checked its own admin.theme type: 'all' | 'dark' | 'light', where
    // 'all' means "follow the browser," not "default to X"). One
    // predictable theme for one non-technical user beats a panel whose
    // colours depend on a setting he never touched.
    theme: 'light',
    // Day first, month by name, 24-hour clock: "29 באוקטובר 2026, 23:06". Payload's
    // default is month-first with a 12-hour clock, which reads backwards in Hebrew.
    dateFormat: "d 'ב'MMMM yyyy, HH:mm",
    // Custom admin components are referenced by path from here (src/), not
    // from the working directory Payload would otherwise assume.
    importMap: { baseDir: path.resolve(dirname) },
    // Payload's default asks gravatar.com for the picture of a hash of the editor's email address.
    avatar: 'default',
    components: {
      Nav: '/components/admin/shell/AdminNav#AdminNav',
      actions: ['/components/admin/shell/TranslationMenu#TranslationMenu'],
      beforeLogin: ['/components/admin/GoogleSignInLink#GoogleSignInLink'],
      graphics: {
        Logo: '/components/admin/graphics/Logo#Logo',
        Icon: '/components/admin/graphics/Icon#Icon',
      },
      views: {
        dashboard: {
          Component: '/components/admin/Dashboard#Dashboard',
        },
      },
    },
    meta: {
      titleSuffix: '- מכון רמח״ל',
    },
  },
  editor: lexicalEditor({ admin: { placeholder: 'כותבים כאן…' } }),
  collections,
  globals,
  // Nothing here uses it, and it is one more public way to ask the database questions.
  graphQL: { disable: true },
  secret: requireEnv('PAYLOAD_SECRET'),
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: { connectionString: databaseUri },
    ...(runsOnCloudflareWorkers() ? { pg: { ...pg, Pool: createRequestScopedPool(currentDatabaseRequest) } } : {}),
    // Schema comes from the committed migrations (`npm run db:migrate`) and
    // from nowhere else. With Payload's default, `next dev` pushed the schema
    // straight into the database and recorded a batch -1 "dev" row in
    // payload_migrations; migrate then refused to run without an interactive
    // confirmation, so every fresh setup needed that row deleted by hand.
    // Two writers of one schema, so there is now exactly one.
    push: false,
  }),
  upload: { limits: { fileSize: UPLOAD_LIMIT_BYTES } },
  plugins: [
    s3Storage({
      enabled: mediaStorage !== null,
      // A Worker holds a request body in its limited memory. The admin
      // obtains a short-lived signed URL and sends the file straight to storage;
      // public reads likewise go straight to the bucket instead of running
      // the Worker for every cover.
      clientUploads: writableMediaStorage !== null,
      collections: {
        media: storageForCollection(),
        recordings: storageForCollection(RECORDINGS_PREFIX),
      },
      bucket: writableMediaStorage?.bucket ?? '',
      config: {
        endpoint: writableMediaStorage?.endpoint,
        region: writableMediaStorage?.region,
        forcePathStyle: true,
        credentials: { accessKeyId: writableMediaStorage?.accessKeyId ?? '', secretAccessKey: writableMediaStorage?.secretAccessKey ?? '' },
      },
    }),
    // Must come after s3Storage: it adds a hook that needs the file already in the bucket.
    appendRecordingDownloadName,
    // Google sign-in for the admin panel — see CLAUDE.md. The
    // package is a single-maintainer auth plugin pinned to an exact version
    // in package.json; an upgrade is a diff to read, not a number to bump.
    // Users.auth.disableLocalStrategy is unconditional: this is the only way
    // into /admin, in every environment, which is why readGoogleSignInConfig
    // requires both variables instead of allowing an unconfigured deployment.
    OAuth2Plugin({
      strategyName: GOOGLE_STRATEGY_NAME,
      serverURL: serverUrl,
      clientId: googleSignIn.clientId,
      clientSecret: googleSignIn.clientSecret,
      providerAuthorizationUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
      tokenEndpoint: GOOGLE_TOKEN_ENDPOINT,
      // Google compares this address with the one the sign-in began with.
      getToken: (code, req) =>
        defaultGetToken(
          GOOGLE_TOKEN_ENDPOINT,
          googleSignIn.clientId,
          googleSignIn.clientSecret,
          signInCallbackUrl(serverUrl, req.headers.get('host')),
          code,
          true,
          req,
        ),
      scopes: ['openid', 'https://www.googleapis.com/auth/userinfo.email', 'https://www.googleapis.com/auth/userinfo.profile'],
      useEmailAsIdentity: true,
      // The plugin's own default field, minus the admin form ever showing
      // it — useEmailAsIdentity means it's never read, and an untranslated "Sub" in an otherwise-Hebrew form is
      // exactly the kind of thing that confuses the non-technical operator
      // this admin is built for.
      subField: {
        name: 'sub',
        type: 'text',
        index: true,
        access: { read: () => true, create: () => true, update: () => false },
        admin: { hidden: true },
      },
      // The plugin's default ("create") would create a user row — with
      // Users.role defaulting to "editor" — for any Google account that
      // completes the flow. Every admin is provisioned by hand instead.
      onUserNotFoundBehavior: 'error',
      // The authorize endpoint never generates or verifies `state` on its
      // own; this is what makes that step happen.
      pkceEnabled: true,
      // The son may be signed into more than one Google account.
      prompt: 'select_account',
      getUserInfo: getGoogleUserInfo,
      successRedirect: () => '/admin',
      // Never reflects the provider's error back to the browser.
      failureRedirect: () => '/admin',
    }),
    checkSessionsAgainstUsers(GOOGLE_STRATEGY_NAME),
    signInOnEveryAddress(serverUrl),
  ],
  // Hebrew is the root locale; English and French are prefixed. The scheme
  // extends to a fourth language by adding one entry here — see
  // CLAUDE.md.
  localization: {
    locales: [
      { code: 'he', label: 'עברית', rtl: true },
      { code: 'en', label: 'English' },
      { code: 'fr', label: 'Français' },
    ],
    defaultLocale: 'he',
    // Global default is off: a missing prose translation must read as absent,
    // not backfilled with Hebrew.
    // Structural reads (e.g. admin list columns) that want a fallback ask for
    // it explicitly per request via Payload's `fallbackLocale` query option.
    fallback: false,
  },
  // The admin UI's own language ships built into Payload — set it, translate
  // nothing by hand. There is one admin persona (the son) and he is Hebrew-
  // speaking, so Hebrew is the only supported admin language: Payload
  // negotiates against the browser's Accept-Language before falling back,
  // and registering en/fr here would let an English-configured browser pull
  // the admin into English. Content locales (he/en/fr) are unaffected — see
  // `localization` above.
  i18n: {
    supportedLanguages: { he },
    fallbackLanguage: 'he',
    // Payload's own label for the preview button is "תצוגה מקדימה", which
    // promises a draft; saving here is publishing, so
    // the button only opens the live page.
    // The others replace wording that reads as translated software ("create
    // new", "bulk distribution upload", "<without X>").
    translations: {
      he: {
        version: { preview: 'צפייה בעמוד באתר' },
        general: {
          createNew: 'הוספה',
          createNewLabel: 'הוספת {{label}}',
          creatingNewLabel: 'הוספת {{label}}',
          successfullyCreated: 'הפריט נוסף ונשמר.',
          untitled: 'בלי כותרת',
          noLabel: '—',
          noResultsDescription: 'עדיין אין כאן פריטים, או שאף פריט לא מתאים לחיפוש ולסינון.',
          updatedSuccessfully: 'נשמר בהצלחה.',
        },
        // Payload says the item does not exist, but it says so after a failed read as well.
        error: { documentNotFound: 'לא הצלחנו לפתוח את פריט {{id}}. ייתכן שהוא נמחק, או שהייתה תקלה רגעית. נסו לפתוח אותו שוב.' },
        fields: { chooseFromExisting: 'בחירה מהקיימים' },
        upload: { bulkUpload: 'העלאת כמה קבצים יחד', dragAndDrop: 'גוררים קובץ לכאן' },
      },
    },
  },
})
