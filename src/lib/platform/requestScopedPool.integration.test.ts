import { describe, expect, it } from 'vitest'

import { createRequestScopedPool } from './requestScopedPool'
import { requireEnv } from './env'

const requestWithAddress = {}
const BACKEND = 'select pg_backend_pid() as connection'

function openPool() {
  let identity = {}
  const Pool = createRequestScopedPool(() => ({ identity }))
  return {
    pool: new Pool({ connectionString: requireEnv('DATABASE_URI') }),
    startRequest: () => {
      identity = {}
    },
  }
}

describe('the pool on Cloudflare', () => {
  it('uses one connection for the queries a request makes one after another', async () => {
    const { pool } = openPool()
    const first = await pool.query<{ connection: number }>(BACKEND)
    const second = await pool.query<{ connection: number }>(BACKEND)

    expect(second.rows).toEqual(first.rows)
  })

  it('never gives a request the connection of another', async () => {
    const { pool, startRequest } = openPool()
    const first = await pool.query<{ connection: number }>(BACKEND)
    startRequest()
    const second = await pool.query<{ connection: number }>(BACKEND)

    expect(second.rows).not.toEqual(first.rows)
  })

  it('connects to the address the request names instead of its own', async () => {
    const Pool = createRequestScopedPool(() => ({ identity: requestWithAddress, connectionString: requireEnv('DATABASE_URI') }))
    const pool = new Pool({ connectionString: 'postgres://nobody@127.0.0.1:1/nowhere' })

    expect((await pool.query('select 1 as one')).rows).toEqual([{ one: 1 }])
  })

  it('uses one connection even for many queries at once', async () => {
    const { pool } = openPool()
    const answers = await Promise.all(Array.from({ length: 30 }, () => pool.query<{ connection: number }>(BACKEND)))

    expect(new Set(answers.map(({ rows }) => rows[0].connection)).size).toBe(1)
  })

  it('goes on after a query that fails', async () => {
    const { pool } = openPool()
    const failing = pool.query('select nothing from nowhere')
    const following = pool.query('select 1 as one')

    await expect(failing).rejects.toThrow('nowhere')
    expect((await following).rows).toEqual([{ one: 1 }])
  })

  it('answers other queries while a transaction holds a connection', async () => {
    const { pool } = openPool()
    const client = await pool.connect()
    await client.query('begin')
    const answer = await pool.query('select 1 as one')
    await client.query('rollback')
    client.release()

    expect(answer.rows).toEqual([{ one: 1 }])
  })
})
