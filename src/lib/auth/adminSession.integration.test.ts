import config from '@payload-config'
import { SignJWT } from 'jose'
import { randomUUID } from 'node:crypto'
import { getPayload } from 'payload'
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest'

import type { Payload } from 'payload'

const email = `session-${randomUUID()}@example.invalid`
let payload: Payload

async function requestHeaders(secret = payload.secret): Promise<Headers> {
  const token = await new SignJWT({ id: 1, collection: 'users', email })
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('5m')
    .sign(new TextEncoder().encode(secret))
  return new Headers({ Cookie: `payload-token=${token}` })
}

const usersWithEmail = () => payload.count({ collection: 'users', where: { email: { equals: email } } })
const removeUser = () => payload.delete({ collection: 'users', where: { email: { equals: email } } })

beforeAll(async () => {
  payload = await getPayload({ config })
})

afterEach(async () => {
  vi.unstubAllEnvs()
  await removeUser()
})

afterAll(removeUser)

describe('an admin session', () => {
  it('is recognised while its user exists and is listed', async () => {
    vi.stubEnv('ADMIN_ALLOWED_EMAILS', email)
    await payload.create({ collection: 'users', data: { email, role: 'editor' } })
    expect((await payload.auth({ headers: await requestHeaders() })).user).toMatchObject({ email, role: 'editor', collection: 'users' })
  })

  it('ends when the user is deleted, and does not bring the user back', async () => {
    vi.stubEnv('ADMIN_ALLOWED_EMAILS', email)
    expect((await payload.auth({ headers: await requestHeaders() })).user).toBeNull()
    expect((await usersWithEmail()).totalDocs).toBe(0)
  })

  it('ends when the email leaves the allowlist', async () => {
    vi.stubEnv('ADMIN_ALLOWED_EMAILS', 'someone.else@example.invalid')
    await payload.create({ collection: 'users', data: { email, role: 'admin' } })
    expect((await payload.auth({ headers: await requestHeaders() })).user).toBeNull()
  })

  it('is refused when signed with another secret', async () => {
    vi.stubEnv('ADMIN_ALLOWED_EMAILS', email)
    await payload.create({ collection: 'users', data: { email, role: 'admin' } })
    expect((await payload.auth({ headers: await requestHeaders('another-secret-entirely-of-some-length') })).user).toBeNull()
  })
})
