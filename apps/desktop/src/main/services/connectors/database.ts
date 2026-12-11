import { neon } from '@neondatabase/serverless'
import type { AuthUser, DbRows, DbStatus, DbTable } from '@shared/models'
import { readEnv } from '../settings/project-settings'
import { addedIds } from './project-connectors'

// The Database tab: a read-only look at the project's own Neon tables, using the
// project's DATABASE_URL from .env.local. Only SELECTs Forge writes itself run
// here, inside read-only transactions; table and column names come from the
// database's own catalog, never from the screen.

const PAGE = 100
/** Columns that look secret are masked, even though this is the person's own data. */
const SECRET = /pass(word)?|hash|secret|token|salt|api_?key|private/i

async function connection(projectId: string, dir: string): Promise<string | null> {
  if (!addedIds(projectId).includes('neon')) return null
  const env = await readEnv(dir)
  return env.find((v) => v.key === 'DATABASE_URL')?.value || null
}

function client(url: string): ReturnType<typeof neon> {
  return neon(url)
}

/** Runs one SELECT in a read-only transaction. */
async function read<T>(url: string, text: string, params: unknown[] = []): Promise<T[]> {
  const sql = client(url)
  const [rows] = await sql.transaction([sql.query(text, params)], { readOnly: true })
  return rows as T[]
}

/** Whether the Database tab has a database to show. */
export async function dbStatus(projectId: string, dir: string): Promise<DbStatus> {
  if (!addedIds(projectId).includes('neon')) return { state: 'off' }
  const url = await connection(projectId, dir)
  if (!url) return { state: 'empty' }
  return { state: 'ready' }
}

const quote = (id: string): string => `"${id.replace(/"/g, '""')}"`

/** The project's tables, with row counts. */
export async function dbTables(projectId: string, dir: string): Promise<DbTable[]> {
  const url = await connection(projectId, dir)
  if (!url) return []
  const rows = await read<{ schema: string; name: string; estimate: string | number }>(
    url,
    `SELECT n.nspname AS schema, c.relname AS name, GREATEST(c.reltuples, 0)::bigint AS estimate
       FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
      WHERE c.relkind IN ('r', 'p', 'v')
        AND (n.nspname = 'public' OR (n.nspname = 'neon_auth' AND c.relname = 'user'))
      ORDER BY (n.nspname = 'public') DESC, c.relname`
  )
  // Estimates are cheap but stale on small tables; count those exactly.
  return Promise.all(
    rows.map(async (r) => {
      let count = Number(r.estimate)
      if (count < 10_000) {
        const [c] = await read<{ n: string }>(
          url,
          `SELECT count(*)::bigint AS n FROM ${quote(r.schema)}.${quote(r.name)}`
        ).catch(() => [{ n: String(count) }])
        count = Number(c.n)
      }
      return {
        schema: r.schema,
        name: r.name,
        label: r.schema === 'neon_auth' ? 'Signed-up users' : r.name,
        rows: count
      }
    })
  )
}

/** One page of rows from a table, with secret-looking columns masked. */
export async function dbRows(
  projectId: string,
  dir: string,
  schema: string,
  table: string,
  opts: { page: number; search: string }
): Promise<DbRows> {
  const url = await connection(projectId, dir)
  if (!url) throw new Error('This project has no database yet.')
  const known = await dbTables(projectId, dir)
  const t = known.find((k) => k.schema === schema && k.name === table)
  if (!t) throw new Error('That table no longer exists.')

  const columns = await read<{ name: string; type: string }>(
    url,
    `SELECT column_name AS name, data_type AS type FROM information_schema.columns
      WHERE table_schema = $1 AND table_name = $2 ORDER BY ordinal_position`,
    [schema, table]
  )
  const from = `${quote(schema)}.${quote(table)}`
  const search = opts.search.trim()
  const textCols = columns.filter((c) => /char|text|uuid|json/.test(c.type) && !SECRET.test(c.name))
  const where =
    search && textCols.length
      ? `WHERE ${textCols.map((c) => `${quote(c.name)}::text ILIKE $1`).join(' OR ')}`
      : ''
  const params = where ? [`%${search.replace(/[%_\\]/g, '\\$&')}%`] : []
  const order = columns.some((c) => c.name === 'created_at')
    ? 'ORDER BY "created_at" DESC'
    : columns.some((c) => c.name === 'id')
      ? 'ORDER BY "id" DESC'
      : ''
  const page = Math.max(0, Math.floor(opts.page))
  const [rows, [total]] = await Promise.all([
    read<Record<string, unknown>>(
      url,
      `SELECT * FROM ${from} ${where} ${order} LIMIT ${PAGE} OFFSET ${page * PAGE}`,
      params
    ),
    read<{ n: string }>(url, `SELECT count(*)::bigint AS n FROM ${from} ${where}`, params)
  ])
  return {
    columns: columns.map((c) => ({ name: c.name, type: c.type, masked: SECRET.test(c.name) })),
    rows: rows.map((r) =>
      Object.fromEntries(
        columns.map((c) => [
          c.name,
          SECRET.test(c.name) && r[c.name] != null ? '••••••' : cell(r[c.name])
        ])
      )
    ),
    total: Number(total.n),
    page,
    pageSize: PAGE
  }
}

/** Values as short display strings. */
function cell(v: unknown): string | null {
  if (v === null || v === undefined) return null
  if (v instanceof Date) return v.toISOString()
  if (typeof v === 'object') return JSON.stringify(v).slice(0, 500)
  return String(v).slice(0, 500)
}

/* ---------- the Neon tab's Accounts section: people who signed up (neon_auth) ---------- */

/** Picks the first column that exists, so both camelCase and snake_case layouts work. */
export const pickColumn = (have: Set<string>, ...names: string[]): string | null =>
  names.find((n) => have.has(n)) ?? null

/** Turns a neon_auth user row into what the Accounts section shows. Exported for tests. */
export function toAuthUser(r: Record<string, unknown>): AuthUser {
  const created = r.created instanceof Date ? r.created.toISOString() : String(r.created ?? '')
  return {
    id: String(r.id),
    name: r.name ? String(r.name) : '',
    email: r.email ? String(r.email) : '',
    verified: r.verified === true || r.verified === 't',
    created
  }
}

/** Everyone who signed up to the site, newest first; an optional name/email search. */
export async function authUsers(
  projectId: string,
  dir: string,
  search: string
): Promise<AuthUser[]> {
  const url = await connection(projectId, dir)
  if (!url) return []
  const cols = await read<{ name: string }>(
    url,
    `SELECT column_name AS name FROM information_schema.columns
      WHERE table_schema = 'neon_auth' AND table_name = 'user'`
  )
  const have = new Set(cols.map((c) => c.name))
  if (!have.has('id')) return []
  const verified = pickColumn(have, 'emailVerified', 'email_verified')
  const created = pickColumn(have, 'createdAt', 'created_at')
  const q = search.trim()
  const searchable = ['name', 'email'].filter((c) => have.has(c))
  const match = searchable.length
    ? searchable.map((c) => `coalesce(${c}, '') ILIKE $2`).join(' OR ')
    : 'false'
  return (
    await read<Record<string, unknown>>(
      url,
      `SELECT id,
              ${have.has('name') ? 'name' : 'NULL'} AS name,
              ${have.has('email') ? 'email' : 'NULL'} AS email,
              ${verified ? quote(verified) : 'false'} AS verified,
              ${created ? quote(created) : 'NULL'} AS created
         FROM neon_auth."user"
        WHERE $1 = '' OR ${match}
        ORDER BY ${created ? quote(created) : 'id'} DESC
        LIMIT 500`,
      [q, `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`]
    )
  ).map(toAuthUser)
}
