/** The words that open the homepage. */
export const HOME_OPENING_TEXTS = ['heroTitle', 'heroSecondLine', 'tagline'] as const

export type HomeOpeningText = (typeof HOME_OPENING_TEXTS)[number]
export type HomeOpening = Record<HomeOpeningText, string>

/**
 * The title is set very large, so on a phone a longer one pushes the buttons off the first screen.
 * The tagline also stands in search results, which cut a description off at about this length.
 */
export const LONGEST_HOME_OPENING_TEXT: Record<HomeOpeningText, number> = {
  heroTitle: 40,
  heroSecondLine: 60,
  tagline: 200,
}

/** What the homepage opens with: the editor's words, or the site's own where the editor left none. */
export function resolveHomeOpening(
  editorTexts: Partial<Record<HomeOpeningText, string | null>> | null | undefined,
  siteTexts: HomeOpening,
): HomeOpening {
  const textOf = (text: HomeOpeningText) => editorTexts?.[text]?.trim() || siteTexts[text]
  return { heroTitle: textOf('heroTitle'), heroSecondLine: textOf('heroSecondLine'), tagline: textOf('tagline') }
}
