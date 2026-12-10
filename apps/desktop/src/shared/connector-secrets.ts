// Keys a connector needs in the site's .env.local, and the checks both the Connectors tab
// and the main process run before saving one.

export interface ConnectorSecret {
  name: string
  label: string
  help: string
  url?: string
  placeholder?: string
  /** What a valid value looks like (a regular expression), e.g. ^sk_(test|live)_. */
  pattern?: string
  /** Said when a value doesn't match `pattern`. */
  patternHint?: string
  /** Not needed to start building (e.g. a webhook secret that comes after publishing). */
  optional?: boolean
  /** Not a secret (an address or a host name): shown as typed instead of as dots. */
  plain?: boolean
}

/** Why a value can't be saved for this key, or null when it looks right. */
export function secretProblem(
  s: Pick<ConnectorSecret, 'label' | 'pattern' | 'patternHint'> & { name?: string },
  value: string
): string | null {
  const v = value.trim()
  if (!v) return null
  if (/\s/.test(v)) return `${s.label} can't contain spaces.`
  // VITE_ keys are built into the site, where every visitor can read them.
  if (
    s.name?.startsWith('VITE_') &&
    /^(sk|rk|re)_|^whsec_|^sntry[su]_|^ntn_|^secret_|^phx_/.test(v)
  )
    return `That's a secret key. ${s.label} is shown to every visitor, so it needs the public key instead.`
  // Some services' secret keys have no telltale prefix (Datadog's API and application keys
  // are plain hex), so a VITE_ key named after one is refused whatever its value.
  if (s.name && /^VITE_DD_(API|APP|APPLICATION)_KEY$/.test(s.name))
    return `${s.label} is a secret key. Keep it in server code (DD_API_KEY), never in a VITE_ key.`
  if (s.pattern && !new RegExp(s.pattern).test(v))
    return s.patternHint ?? `That doesn't look like a ${s.label}.`
  return null
}

/** Whether a payment-style key (sk_test_…, pk_live_…) is for test mode or real money. */
export function keyMode(value: string): 'test' | 'live' | null {
  const m = /^(?:sk|pk|rk)_(test|live)_/.exec(value.trim())
  return m ? (m[1] as 'test' | 'live') : null
}
