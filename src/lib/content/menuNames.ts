/** The pages named in the site's menu, in the order they appear there. */
export const MENU_PAGES = [
  'catalogue',
  'courses',
  'recordings',
  'questions',
  'beitRamhal',
  'ramhal',
  'chriqui',
  'donate',
  'contact',
] as const

export type MenuPage = (typeof MENU_PAGES)[number]
export type MenuNames = Record<MenuPage, string>

/** About as long as the header can carry seven names of, on two lines, beside the logo. */
export const LONGEST_MENU_NAME = 24

/** What each menu link says: the editor's name for it, or the site's own where the editor left none. */
export function resolveMenuNames(
  editorNames: Partial<Record<MenuPage, string | null>> | null | undefined,
  siteNames: MenuNames,
): MenuNames {
  const nameOf = (page: MenuPage) => editorNames?.[page]?.trim() || siteNames[page]
  return {
    catalogue: nameOf('catalogue'),
    courses: nameOf('courses'),
    recordings: nameOf('recordings'),
    questions: nameOf('questions'),
    beitRamhal: nameOf('beitRamhal'),
    ramhal: nameOf('ramhal'),
    chriqui: nameOf('chriqui'),
    donate: nameOf('donate'),
    contact: nameOf('contact'),
  }
}
