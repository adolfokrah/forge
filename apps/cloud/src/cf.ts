// Calls to Cloudflare's API with Forge Cloud's token (never sent to the app).

export const CF = 'https://api.cloudflare.com/client/v4'

export interface CfEnv {
  ACCOUNT_ID: string
  CF_API_TOKEN: string
  /** The zone customers point their domains at (Cloudflare for SaaS). Empty until set up. */
  SAAS_ZONE_ID?: string
}

export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
    /** A machine-readable reason the app acts on, e.g. 'upgrade'. */
    public code?: string
  ) {
    super(message)
  }
}

async function call<T>(env: CfEnv, url: string, init: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { Authorization: `Bearer ${env.CF_API_TOKEN}`, ...init.headers }
  })
  const body = (await res.json().catch(() => ({}))) as {
    success?: boolean
    result?: T
    errors?: { code?: number; message: string }[]
  }
  if (!res.ok || body.success === false)
    throw new HttpError(
      502,
      body.errors?.map((e) => (e.code ? `${e.message} (${e.code})` : e.message)).join('; ') ||
        `Cloudflare said ${res.status}`
    )
  return body.result as T
}

/** An account-level call, e.g. `/workers/scripts/x`. */
export const cf = <T>(env: CfEnv, path: string, init: RequestInit = {}): Promise<T> =>
  call<T>(env, `${CF}/accounts/${env.ACCOUNT_ID}${path}`, init)

/** A call on the customer-domains zone, e.g. `/custom_hostnames`. */
export function cfZone<T>(env: CfEnv, path: string, init: RequestInit = {}): Promise<T> {
  if (!env.SAAS_ZONE_ID)
    throw new HttpError(
      503,
      'Custom domains aren’t switched on for Forge hosting yet.',
      'domains-off'
    )
  return call<T>(env, `${CF}/zones/${env.SAAS_ZONE_ID}${path}`, init)
}

/** Cloudflare's GraphQL analytics. */
export async function graphql<T>(env: CfEnv, query: string, variables: object): Promise<T> {
  const res = await fetch(`${CF}/graphql`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.CF_API_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables })
  })
  const body = (await res.json().catch(() => ({}))) as {
    data?: T
    errors?: { message: string }[] | null
  }
  if (body.errors?.length) {
    const msg = body.errors[0].message
    throw new HttpError(
      502,
      /authoriz|permission|access/i.test(msg)
        ? 'Forge hosting can’t read usage yet (the Cloudflare token needs Account Analytics: Read).'
        : msg
    )
  }
  return body.data as T
}
