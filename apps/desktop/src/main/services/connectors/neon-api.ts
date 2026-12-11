// A small client for the Neon API (console.neon.tech/api/v2), used by Forge itself with the
// person's Neon API key from the Keychain. The key never leaves this process: sites get
// their own narrow keys (see storage.ts).

const BASE = 'https://console.neon.tech/api/v2'

export class NeonApiError extends Error {
  constructor(
    message: string,
    readonly status: number
  ) {
    super(message)
  }
}

export interface NeonBranch {
  project: string
  branch: string
}

export interface StorageInfo {
  endpoint: string
  region: string
}

export interface NeonObject {
  key: string
  size: number
  modified: string
}

/** A branch's Managed Better Auth (Neon Auth) settings. */
export interface AuthConfig {
  baseUrl: string
  jwksUrl: string
}

export type Fetch = typeof fetch

/**
 * Path segments, each encoded (object keys may hold slashes). Encoding leaves '.' and
 * '..' alone and URLs resolve them, so those (and empty parts) are refused outright:
 * a stored id or file name of '..' must never point a request at its parent.
 */
export const seg = (...parts: string[]): string =>
  parts
    .map((p) => {
      if (p === '' || p === '.' || p === '..') throw new Error('That name can’t be used here.')
      return encodeURIComponent(p)
    })
    .join('/')

export interface NeonApi {
  call<T>(method: string, path: string, body?: unknown): Promise<T>
  findBranch(host: string): Promise<NeonBranch | null>
  storage(b: NeonBranch): Promise<StorageInfo | null>
  buckets(b: NeonBranch): Promise<{ name: string; public: boolean }[]>
  createBucket(b: NeonBranch, name: string, isPublic: boolean): Promise<void>
  storageKey(b: NeonBranch, name: string): Promise<{ id: string; secret: string }>
  revokeStorageKey(b: NeonBranch, tokenId: string): Promise<void>
  objects(
    b: NeonBranch,
    bucket: string,
    opts: { cursor?: string; limit?: number }
  ): Promise<{ objects: NeonObject[]; cursor: string | null }>
  presign(
    b: NeonBranch,
    bucket: string,
    key: string,
    operation: 'upload' | 'download',
    contentType?: string
  ): Promise<{ url: string; method: string; headers: Record<string, string> }>
  deleteObject(b: NeonBranch, bucket: string, key: string): Promise<void>
  auth(b: NeonBranch): Promise<AuthConfig | null>
  enableAuth(b: NeonBranch): Promise<AuthConfig>
  deleteAuthUser(b: NeonBranch, userId: string): Promise<void>
}

const authConfig = (r: { base_url: string; jwks_url: string }): AuthConfig => ({
  baseUrl: r.base_url.replace(/\/$/, ''),
  jwksUrl: r.jwks_url
})

/** A Neon API client using the person's Neon API key. */
export function neonApi(token: string, fetchImpl: Fetch = fetch): NeonApi {
  async function call<T>(method: string, path: string, body?: unknown): Promise<T> {
    const res = await fetchImpl(`${BASE}${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' })
      },
      body: body === undefined ? undefined : JSON.stringify(body)
    })
    if (!res.ok) {
      const text = await res.text().catch(() => '')
      let message = text
      try {
        message = (JSON.parse(text) as { message?: string }).message ?? text
      } catch {
        // Not JSON; keep the text.
      }
      if (res.status === 401)
        message = 'Neon refused the API key. Connect Neon again in Connectors.'
      throw new NeonApiError(message || `Neon answered ${res.status}.`, res.status)
    }
    return (res.status === 204 ? null : await res.json()) as T
  }
  const branchPath = (b: NeonBranch): string =>
    `/projects/${seg(b.project)}/branches/${seg(b.branch)}`

  return {
    call,

    /** Finds the project and branch behind a Postgres host such as ep-x-y-pooler.c-2.us-east-2.aws.neon.tech. */
    async findBranch(host: string): Promise<NeonBranch | null> {
      const endpoint = host.split('.')[0].replace(/-pooler$/, '')
      if (!/^ep-[a-z0-9-]+$/.test(endpoint)) return null
      const projectIds = new Set<string>()
      const list = async (query: string): Promise<void> => {
        let cursor = ''
        for (let page = 0; page < 20; page++) {
          const r = await call<{ projects: { id: string }[]; pagination?: { cursor?: string } }>(
            'GET',
            `/projects?limit=400${query}${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`
          )
          r.projects.forEach((p) => projectIds.add(p.id))
          const next = r.pagination?.cursor
          if (!next || r.projects.length === 0 || next === cursor) break
          cursor = next
        }
      }
      await list('').catch(() => undefined)
      const orgs = await call<{ organizations?: { id: string }[] }>(
        'GET',
        '/users/me/organizations'
      ).catch(() => ({ organizations: [] }))
      for (const o of orgs.organizations ?? [])
        await list(`&org_id=${encodeURIComponent(o.id)}`).catch(() => undefined)
      for (const project of projectIds) {
        const r = await call<{ endpoints: { id: string; branch_id: string }[] }>(
          'GET',
          `/projects/${seg(project)}/endpoints`
        ).catch(() => ({ endpoints: [] }))
        const hit = r.endpoints.find((e) => e.id === endpoint)
        if (hit) return { project, branch: hit.branch_id }
      }
      return null
    },

    /** The branch's S3 endpoint and region, or null where Neon has no file storage. */
    async storage(b: NeonBranch): Promise<StorageInfo | null> {
      try {
        const r = await call<{ enabled: boolean; s3_endpoint: string; region: string }>(
          'GET',
          `${branchPath(b)}/storage`
        )
        return r.enabled ? { endpoint: r.s3_endpoint.replace(/\/$/, ''), region: r.region } : null
      } catch (e) {
        if (e instanceof NeonApiError && e.status === 404) return null
        throw e
      }
    },

    async buckets(b: NeonBranch): Promise<{ name: string; public: boolean }[]> {
      const r = await call<{ buckets: { name: string; access_level: string }[] }>(
        'GET',
        `${branchPath(b)}/buckets`
      )
      return r.buckets.map((x) => ({ name: x.name, public: x.access_level === 'public_read' }))
    },

    async createBucket(b: NeonBranch, name: string, isPublic: boolean): Promise<void> {
      await call('POST', `${branchPath(b)}/buckets`, {
        name,
        access_level: isPublic ? 'public_read' : 'private'
      })
    },

    /** A key that can only read and write this branch's files (S3 access key id and secret). */
    async storageKey(b: NeonBranch, name: string): Promise<{ id: string; secret: string }> {
      const r = await call<{ token_id: string; s3_secret_access_key: string }>(
        'POST',
        `${branchPath(b)}/credentials`,
        { name, scopes: ['storage:read', 'storage:write'], principal_type: 'user' }
      )
      return { id: r.token_id, secret: r.s3_secret_access_key }
    },

    /** Revokes a key made by storageKey (gone already counts as done). */
    async revokeStorageKey(b: NeonBranch, tokenId: string): Promise<void> {
      try {
        await call('DELETE', `${branchPath(b)}/credentials/${seg(tokenId)}`)
      } catch (e) {
        if (e instanceof NeonApiError && e.status === 404) return
        throw e
      }
    },

    async objects(
      b: NeonBranch,
      bucket: string,
      opts: { cursor?: string; limit?: number }
    ): Promise<{ objects: NeonObject[]; cursor: string | null }> {
      const q = new URLSearchParams({ limit: String(opts.limit ?? 200) })
      if (opts.cursor) q.set('cursor', opts.cursor)
      const r = await call<{
        objects: { key: string; size: number; last_modified: string }[]
        next_cursor?: string
        is_truncated: boolean
      }>('GET', `${branchPath(b)}/buckets/${seg(bucket)}/objects?${q}`)
      return {
        objects: r.objects.map((o) => ({ key: o.key, size: o.size, modified: o.last_modified })),
        cursor: r.is_truncated && r.next_cursor ? r.next_cursor : null
      }
    },

    async presign(
      b: NeonBranch,
      bucket: string,
      key: string,
      operation: 'upload' | 'download',
      contentType?: string
    ): Promise<{ url: string; method: string; headers: Record<string, string> }> {
      return call('POST', `${branchPath(b)}/buckets/${seg(bucket)}/objects/${seg(key)}/presign`, {
        operation,
        ...(contentType ? { content_type: contentType } : {}),
        expires_in_seconds: 600
      })
    },

    async deleteObject(b: NeonBranch, bucket: string, key: string): Promise<void> {
      await call('DELETE', `${branchPath(b)}/buckets/${seg(bucket)}/objects/${seg(key)}`)
    },

    /** The branch's Neon Auth, or null when it isn't switched on. */
    async auth(b: NeonBranch): Promise<AuthConfig | null> {
      try {
        return authConfig(
          await call<{ base_url: string; jwks_url: string }>('GET', `${branchPath(b)}/auth`)
        )
      } catch (e) {
        if (e instanceof NeonApiError && e.status === 404) return null
        throw e
      }
    },

    /** Switches on Neon Auth (Managed Better Auth) for the branch's default database. */
    async enableAuth(b: NeonBranch): Promise<AuthConfig> {
      return authConfig(
        await call<{ base_url: string; jwks_url: string }>('POST', `${branchPath(b)}/auth`, {
          auth_provider: 'better_auth'
        })
      )
    },

    async deleteAuthUser(b: NeonBranch, userId: string): Promise<void> {
      await call('DELETE', `${branchPath(b)}/auth/users/${seg(userId)}`)
    }
  }
}
