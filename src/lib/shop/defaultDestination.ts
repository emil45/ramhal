/**
 * The country the cart and the checkout form open on. A country the customer
 * already chose comes first, then the one they are visiting from, because that
 * is where most people want their order sent; the language is only a guess (a
 * French reader may live in Israel). Each is used only if the shop ships
 * there, otherwise the first country the form offers, so the form never opens
 * on a destination it would then refuse.
 */
export function defaultDestinationCountry(input: {
  servedCountries: readonly string[]
  chosenCountry: string | null
  visitorCountry: string | null
  languageCountry: string
}): string | undefined {
  const { servedCountries, chosenCountry, visitorCountry, languageCountry } = input
  const preferred = [chosenCountry, visitorCountry, languageCountry].find(
    (country) => country !== null && servedCountries.includes(country),
  )
  return preferred ?? servedCountries[0]
}
