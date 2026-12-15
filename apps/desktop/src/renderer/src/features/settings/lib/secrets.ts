import type { EnvVar } from '@shared/models'

const ENV_KEY = /^[A-Za-z_][A-Za-z0-9_]*$/

/** Why a secret's name can't be used, or null when it's fine. */
export function secretNameError(key: string, vars: EnvVar[], editing?: string): string | null {
  if (!ENV_KEY.test(key)) return `"${key}": names can use letters, numbers and _ only.`
  if (key !== editing && vars.some((v) => v.key === key)) return `${key} is already here.`
  return null
}

/** A name as typed: spaces become underscores. */
export const cleanName = (name: string): string => name.replace(/\s/g, '_')

/**
 * A secret's value with the private part hidden: the kind of value it is (a URL's scheme,
 * a key's "sk_test_" start) stays readable, the rest becomes dots.
 */
export function maskValue(value: string): string {
  if (!value) return '—'
  const start =
    value.match(/^[a-z][a-z0-9+.-]*:\/\//i)?.[0] ??
    value.match(/^[a-z]{1,4}(_[a-z]{1,5})?_/i)?.[0] ??
    ''
  const dots = Math.min(12, Math.max(8, value.length - start.length))
  return start + '•'.repeat(dots)
}

/** The secrets with one changed, added or removed, ready to save. */
export function withSecret(vars: EnvVar[], key: string, value: string | null): EnvVar[] {
  if (value === null) return vars.filter((v) => v.key !== key)
  return vars.some((v) => v.key === key)
    ? vars.map((v) => (v.key === key ? { key, value } : v))
    : [...vars, { key, value }]
}
