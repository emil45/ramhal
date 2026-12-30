import pg from 'pg'

import type { PoolClient, PoolConfig } from 'pg'

type ConnectCallback = (error: Error | undefined, client: PoolClient | undefined, release: (error?: boolean | Error) => void) => void

/**
 * How many connections one request may hold. A transaction keeps one for itself while the hooks inside it
 * may ask for another, and Cloudflare allows a request six sockets in all, storage included.
 */
const CONNECTIONS_PER_REQUEST = 4

/** A request that waits this long for a connection is stuck, and says so rather than hanging. */
const CONNECTION_TIMEOUT_MILLISECONDS = 10_000

/** What the pool needs to know of the request being answered. */
export type DatabaseRequest = {
  /** An object that stands for the request and for no other. */
  identity: object
  /** Where to connect, when this is not the address the pool was made with. */
  connectionString?: string
}

/**
 * A pool for Cloudflare Workers, which forbid one request to use a connection that another opened, but
 * keep the server's memory between requests. Every request gets a pool of its own, so its queries share a few connections instead of opening one each:
 * a single admin page makes dozens of queries, and opening a connection takes longer than most of them.
 *
 * Nothing closes a request's pool: Cloudflare closes the sockets when the request is over.
 */
export function createRequestScopedPool(currentRequest: () => DatabaseRequest): typeof pg.Pool {
  return class RequestScopedPool extends pg.Pool {
    readonly #settings: PoolConfig
    readonly #pools = new WeakMap<object, pg.Pool>()

    constructor(settings: PoolConfig = {}) {
      super(settings)
      this.#settings = { connectionTimeoutMillis: CONNECTION_TIMEOUT_MILLISECONDS, ...settings, max: CONNECTIONS_PER_REQUEST }
    }

    #poolOfRequest(): pg.Pool {
      const { identity, connectionString } = currentRequest()
      const existing = this.#pools.get(identity)
      if (existing) return existing

      const pool = new pg.Pool(connectionString ? { ...this.#settings, connectionString } : this.#settings)
      // An idle connection that breaks reports here. Without a listener it would stop the whole server.
      pool.on('error', (error) => this.emit('error', error))
      this.#pools.set(identity, pool)
      return pool
    }

    // `query` of the parent class asks `connect` for its connection, so this one method covers both.
    override connect(): Promise<PoolClient>
    override connect(callback: ConnectCallback): void
    override connect(callback?: ConnectCallback): Promise<PoolClient> | void {
      const pool = this.#poolOfRequest()
      return callback ? pool.connect(callback) : pool.connect()
    }
  }
}
