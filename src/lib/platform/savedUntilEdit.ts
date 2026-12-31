import 'server-only'

import { unstable_cache } from 'next/cache'
import { cache } from 'react'

import type { Locale } from '@/lib/locale/locale'

/**
 * Keeps what `load` reads from the database, per language, until an editor saves something: `revalidateStorefront`
 * marks it stale together with the stored pages. For what a page rendered for one visitor needs from the shop's
 * content, so that rendering it does not wake the database. `load` must read only content whose every save runs
 * that hook, and return plain data. `name` tells one saved value from another.
 *
 * Every build starts afresh, as it does with the pages: Next.js otherwise hands saved values on from one build to
 * the next, also when the database was restored or changed by a script in between.
 */
export function savedUntilEdit<Value>(name: string, load: (locale: Locale) => Promise<Value>): (locale: Locale) => Promise<Value> {
  return cache(unstable_cache(load, [name, process.env.SITE_VERSION ?? 'unnamed'], { revalidate: false }))
}
