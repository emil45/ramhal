type OrganizationDetails = {
  address?: string | null
  email?: string | null
  logoUrl: string
  name: string
  phones: string[]
  socialUrls: string[]
  url: string
}

/** The institute as search engines read it (schema.org), so a result can show its phone and address.
 * Opening hours are left out: an editor writes them as free text, which schema.org does not accept. */
export function organizationData({ address, email, logoUrl, name, phones, socialUrls, url }: OrganizationDetails) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name,
    url,
    logo: logoUrl,
    ...(address && { address }),
    ...(email && { email }),
    ...(phones.length > 0 && { telephone: phones }),
    ...(socialUrls.length > 0 && { sameAs: socialUrls }),
  }
}

/** JSON for a `<script>` element: an editor's text cannot close the element early. */
export function scriptJson(data: object): string {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}
