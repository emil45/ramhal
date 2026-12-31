const VERIFICATION_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify'

/** The hidden field in which Turnstile puts its proof that a person is there. */
export const BOT_CHECK_FIELD = 'cf-turnstile-response'

// Cloudflare's own limit. A longer text cannot be a proof it gave.
const LONGEST_PROOF = 2048

// The customer is waiting for this before the order is even begun.
const VERIFICATION_TIMEOUT_MILLISECONDS = 5_000

/** Failures that say nothing about the customer: ours to repair, or Cloudflare's. */
const FAULTS_OF_THE_CHECK = ['internal-error', 'invalid-input-secret', 'missing-input-secret']

export type BotCheckResult = 'passed' | 'refused' | 'unavailable'

function readErrorCodes(answer: object): unknown[] {
  return 'error-codes' in answer && Array.isArray(answer['error-codes']) ? answer['error-codes'] : []
}

/** What Cloudflare's answer about one proof means for the order. */
export function readBotCheckAnswer(answer: unknown): BotCheckResult {
  if (typeof answer !== 'object' || answer === null || !('success' in answer)) return 'unavailable'
  if (answer.success === true) return 'passed'
  return readErrorCodes(answer).some((code) => FAULTS_OF_THE_CHECK.some((fault) => fault === code)) ? 'unavailable' : 'refused'
}

/**
 * Asks Cloudflare whether a person filled in the form. "unavailable" is kept
 * apart from "refused" so that a fault at Cloudflare does not close the shop:
 * a robot cannot cause it, and only loses the guard while it lasts.
 */
export async function verifyBotCheck(secretKey: string, proof: unknown): Promise<BotCheckResult> {
  if (typeof proof !== 'string' || proof === '' || proof.length > LONGEST_PROOF) return 'refused'

  try {
    const response = await fetch(VERIFICATION_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ secret: secretKey, response: proof }),
      signal: AbortSignal.timeout(VERIFICATION_TIMEOUT_MILLISECONDS),
    })
    const answer: unknown = await response.json()
    const result = readBotCheckAnswer(answer)
    if (result === 'unavailable') console.error('The checkout bot check could not be made; the order goes on without it.', answer)
    return result
  } catch (error) {
    console.error('The checkout bot check could not be reached; the order goes on without it.', error)
    return 'unavailable'
  }
}
