// Payload hands an array field's rows to `validate` as unknown values.
function weightOf(row: unknown): unknown {
  return typeof row === 'object' && row !== null && 'upToGrams' in row ? row.upToGrams : undefined
}

/**
 * A zone needs at least one price, and two prices for the same weight would
 * leave it to chance which one a customer pays. The messages are Hebrew
 * because the son reads them in the admin.
 */
export function validateWeightPrices(rows: readonly unknown[] | null | undefined): string | true {
  const weights = (rows ?? []).map(weightOf)
  if (weights.length === 0) return 'צריך לפחות מחיר אחד.'

  const repeated = weights.find((weight, index) => typeof weight === 'number' && weights.indexOf(weight) !== index)
  return repeated === undefined ? true : `המשקל ${String(repeated)} גרם מופיע יותר מפעם אחת.`
}
