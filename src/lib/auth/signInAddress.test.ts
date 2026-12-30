import { describe, expect, it } from 'vitest'

import { returnToStartingAddress, signInCallbackUrl } from '@/lib/auth/signInAddress'

const SERVER_URL = 'https://www.ramhal.com'

function start(host: string): Response {
  const google = `https://accounts.google.com/o/oauth2/v2/auth?client_id=x&redirect_uri=${encodeURIComponent(`${SERVER_URL}/api/users/oauth/callback`)}`
  const response = new Response(null, { status: 302, headers: { Location: google, 'Set-Cookie': 'pkce_verifier=secret' } })
  return returnToStartingAddress(response, SERVER_URL, host)
}

describe('signing in', () => {
  it.each(['www.ramhal.com', 'ramhal.ramhal.workers.dev'])('returns to %s when it began there', (host) => {
    const response = start(host)
    const location = new URL(response.headers.get('Location') ?? '')
    expect(location.host).toBe('accounts.google.com')
    expect(location.searchParams.get('redirect_uri')).toBe(`https://${host}/api/users/oauth/callback`)
    expect(location.searchParams.get('redirect_uri')).toBe(signInCallbackUrl(SERVER_URL, host))
    expect(response.headers.get('Set-Cookie')).toBe('pkce_verifier=secret')
  })

  it('starts over on the main address when Google does not know the one it began on', () => {
    const response = start('ramhal.com')
    expect(response.headers.get('Location')).toBe('https://www.ramhal.com/api/users/oauth/authorize')
    expect(response.headers.get('Set-Cookie')).toBeNull()
  })

  it('never returns to a host that is not this site', () => {
    expect(signInCallbackUrl(SERVER_URL, 'attacker.example')).toBe('https://www.ramhal.com/api/users/oauth/callback')
  })
})
