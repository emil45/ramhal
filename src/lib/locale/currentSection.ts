export type SectionLink = {
  href: string
  /** Further path prefixes that belong to this section, e.g. book pages under "books". */
  alsoActiveUnder?: string[]
}

function isUnder(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`)
}

/** Whether the page at `pathname` belongs to the section a menu link opens. */
export function isCurrentSection(pathname: string, link: SectionLink): boolean {
  // Hebrew path segments may arrive percent-encoded; the hrefs are not.
  const decodedPathname = decodeURIComponent(pathname)
  return [link.href, ...(link.alsoActiveUnder ?? [])].some((prefix) => isUnder(decodedPathname, prefix))
}
