// Many listeners keep lessons on a phone or an MP3 player rather than stream
// them. A link's `download` attribute is ignored across origins, and the files
// are served from the media bucket's own address, so the file itself has to say
// "save me, under this name": the Content-Disposition it is served with. An
// audio element ignores that header, so streaming is unaffected.

const FALLBACK_FILE_NAME = 'lesson.mp3'

/** Characters no file system accepts in a name, and control characters. */
const UNSAFE_IN_FILE_NAMES = /[\\/:*?"<>|\u0000-\u001f]/g

export function downloadFileName(title: string): string {
  const safe = title.replace(UNSAFE_IN_FILE_NAMES, ' ').replace(/\s+/g, ' ').trim()
  return safe ? `${safe}.mp3` : FALLBACK_FILE_NAME
}

/**
 * The header for a lesson's file. Older clients read only `filename`, which must
 * be plain ASCII; every current browser reads the UTF-8 `filename*` (RFC 6266),
 * which carries the Hebrew or French title.
 */
export function attachmentDisposition(title: string): string {
  const name = downloadFileName(title)
  const encoded = encodeURIComponent(name).replace(/['()*]/g, (character) => `%${character.charCodeAt(0).toString(16).toUpperCase()}`)
  return `attachment; filename="${FALLBACK_FILE_NAME}"; filename*=UTF-8''${encoded}`
}
