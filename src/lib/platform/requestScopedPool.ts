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

/** One request's connections, and the end of its line of queries. */
type RequestConnections = { pool: pg.Pool; lastQuery: Promise<void> }

/**
 * A pool for Cloudflare Workers, which forbid one request to use a connection that another opened, but keep
 * the server's memory between requests. Every request gets a pool of its own, so its queries share
 * connections instead of opening one each. They also wait for each other instead of running side by side:
 * opening a connection takes some 60 ms, and the query ahead only one or two. A transaction keeps its
 * connection to itself, and queries outside it go on another.
 *
 * Nothing closes a request's pool: Cloudflare closes the sockets when the request is over.
 */
export function createRequestScopedPool(currentRequest: () => DatabaseRequest): typeof pg.Pool {
  return class RequestScopedPool extends pg.Pool {
    readonly #settings: PoolConfig
    readonly #requests = new WeakMap<object, RequestConnections>()

    constructor(settings: PoolConfig = {}) {
      super(settings)
      this.#settings = { connectionTimeoutMillis: CONNECTION_TIMEOUT_MILLISECONDS, ...settings, max: CONNECTIONS_PER_REQUEST }
    }

    #currentConnections(): RequestConnections {
      const { identity, connectionString } = currentRequest()
      const existing = this.#requests.get(identity)
      if (existing) return existing

      const pool = new pg.Pool(connectionString ? { ...this.#settings, connectionString } : this.#settings)
      // An idle connection that breaks reports here. Without a listener it would stop the whole server.
      pool.on('error', (error) => this.emit('error', error))
      const connections = { pool, lastQuery: Promise.resolve() }
      this.#requests.set(identity, connections)
      return connections
    }

    // `query` of the parent class asks here for its connection, with a callback; a transaction asks without one.
    override connect(): Promise<PoolClient>
    override connect(callback: ConnectCallback): void
    override connect(callback?: ConnectCallback): Promise<PoolClient> | void {
      const connections = this.#currentConnections()
      if (!callback) return connections.pool.connect()
      connections.lastQuery = connections.lastQuery.then(() => connectForOneQuery(connections.pool, callback))
    }
  }
}

/** Resolves when the query that `callback` starts has given its connection back. */
function connectForOneQuery(pool: pg.Pool, callback: ConnectCallback): Promise<void> {
  return new Promise((resolve) => {
    pool.connect((error, client, release) => {
      const noteRelease = (_error: Error, released: PoolClient) => {
        if (released !== client) return
        pool.off('release', noteRelease)
        resolve()
      }
      if (client) pool.on('release', noteRelease)
      else resolve()
      callback(error, client, release)
    })
  })
}
