// Site names become the first part of the address: <name>.<subdomain>.workers.dev.
// Each site runs as a Worker with exactly that name.

/** Names Forge keeps for itself or that would confuse visitors. Includes every Worker of
 *  Forge's own in the same Cloudflare account (forge-cloud, the website's forge-site): a
 *  site is published as a Worker of the same name, so it would replace them. */
const RESERVED = new Set([
  'forge',
  'forge-cloud',
  'forge-site',
  'api',
  'www',
  'app',
  'admin',
  'dashboard',
  'mail',
  'email',
  'support',
  'help',
  'docs',
  'status',
  'login',
  'signin',
  'signup',
  'account',
  'billing',
  'cloudflare',
  'workers'
])

/** Why a name can't be used, or null when it can. */
export function checkName(name: string): string | null {
  if (name.length < 3) return 'Use at least 3 characters.'
  if (name.length > 40) return 'Use at most 40 characters.'
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name))
    return 'Use lowercase letters, numbers and single dashes, like my-bakery.'
  if (RESERVED.has(name)) return 'That name is reserved. Try another.'
  return null
}

/** The Worker that serves a site. */
export const workerName = (name: string): string => name

export const siteUrl = (name: string, subdomain: string): string =>
  `https://${workerName(name)}.${subdomain}.workers.dev`
