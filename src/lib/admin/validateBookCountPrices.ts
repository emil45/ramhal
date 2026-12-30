// Payload hands an array field's rows to `validate` as unknown values.
function bookCountOf(row: unknown): unknown {
  return typeof row === 'object' && row !== null && 'upToBooks' in row ? row.upToBooks : undefined
}

/**
 * A zone needs at least one price, and two prices for the same number of books
 * would leave it to chance which one a customer pays. The messages are Hebrew
 * because the son reads them in the admin.
 */
export function validateBookCountPrices(rows: readonly unknown[] | null | undefined): string | true {
  const bookCounts = (rows ?? []).map(bookCountOf)
  if (bookCounts.length === 0) return 'צריך לפחות מחיר אחד.'

  const repeated = bookCounts.find((count, index) => typeof count === 'number' && bookCounts.indexOf(count) !== index)
  return repeated === undefined ? true : `יש יותר ממחיר אחד עד ${String(repeated)} ספרים.`
}
