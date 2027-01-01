type BookDetails = {
  description: string
  imageUrl: string | null
  isbn?: string | null
  name: string
  /** The price in shekels, or null when the book cannot be ordered on this page. */
  priceInShekels: number | null
  publisher: string | null
  url: string
}

/**
 * A book as search engines read it (schema.org), so that a result can show its
 * price. It is a product only where a visitor can order it: Google treats a
 * product with no offer as an error.
 */
export function bookData({ description, imageUrl, isbn, name, priceInShekels, publisher, url }: BookDetails) {
  return {
    '@context': 'https://schema.org',
    '@type': priceInShekels === null ? 'Book' : ['Product', 'Book'],
    name,
    description,
    url,
    ...(imageUrl && { image: imageUrl }),
    ...(isbn && { isbn }),
    ...(publisher && { publisher: { '@type': 'Organization', name: publisher } }),
    ...(priceInShekels !== null && {
      offers: {
        '@type': 'Offer',
        price: priceInShekels,
        priceCurrency: 'ILS',
        availability: 'https://schema.org/InStock',
        url,
      },
    }),
  }
}
