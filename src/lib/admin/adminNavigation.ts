export const ADMIN_HOME_PATH = '/admin'

/** The group whose pages are set once and then left alone; the menu keeps it folded. */
export const RARELY_USED_GROUP = 'הגדרות'

export type AdminDestination = { slug: string; label: string; href: string }
export type AdminNavigationGroup = { label: string; destinations: AdminDestination[] }

/**
 * The address that opens a page in Hebrew. Payload remembers the last language
 * edited, so without this a visit to an English translation leaves every form
 * opened afterwards in English, looking empty.
 */
export function inHebrew(href: string): string {
  return `${href}?locale=he`
}

type ConfiguredGroup = { label: string; entities: { slug: string; type: string; label: unknown }[] }

/** Payload's own grouping of its collections and globals, as the menu's links. Groups with nothing to show are left out. */
export function buildAdminNavigation(groups: ConfiguredGroup[]): AdminNavigationGroup[] {
  return groups
    .filter((group) => group.entities.length > 0)
    .map((group) => ({
      label: group.label,
      destinations: group.entities.map(({ slug, type, label }) => ({
        slug,
        label: typeof label === 'string' ? label : slug,
        href: `${ADMIN_HOME_PATH}/${type}/${slug}`,
      })),
    }))
}

/** Whether the page on screen belongs to a menu link: the page itself, or an item inside its list. */
export function isCurrentDestination(href: string, pathname: string): boolean {
  if (href === ADMIN_HOME_PATH) return pathname === ADMIN_HOME_PATH
  return pathname === href || pathname.startsWith(`${href}/`)
}

/** Which collection or global an admin address is editing, or `null` on a list or the home page. */
export function editedEntity(pathname: string): { type: 'collection' | 'global'; slug: string } | null {
  const [, admin, kind, slug, id] = pathname.split('/')
  if (`/${admin}` !== ADMIN_HOME_PATH || !slug) return null
  if (kind === 'globals') return { type: 'global', slug }
  if (kind === 'collections' && id) return { type: 'collection', slug }
  return null
}
