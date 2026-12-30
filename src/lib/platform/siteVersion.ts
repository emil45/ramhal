/** Carries the name of the published build on every admin answer (next.config.ts). */
export const SITE_VERSION_HEADER = 'x-site-version'

/** Whether the site was published again since this page was opened. An answer without a name, such as an error on the way, says nothing. */
export function wasPublishedSince(openedVersion: string | undefined, answeredVersion: string | null): boolean {
  return Boolean(openedVersion && answeredVersion && answeredVersion !== openedVersion)
}
