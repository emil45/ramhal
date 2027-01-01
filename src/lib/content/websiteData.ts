/**
 * Other ways people write the institute's name. Most Hebrew searches leave out
 * the gershayim of רמח״ל, a spelling that appears nowhere in the site's own text.
 */
const ALTERNATE_NAMES = ['מכון רמחל', 'מכון הרמחל', 'Institut Ramhal', 'Machon Ramhal', 'ramhal.com']

/**
 * The site's name for search engines. Google reads it only on the home page at
 * the root of the domain, which is the Hebrew one.
 */
export function websiteData({ name, url }: { name: string; url: string }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name,
    alternateName: ALTERNATE_NAMES,
    url,
  }
}
