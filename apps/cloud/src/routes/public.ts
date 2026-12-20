// Routes anyone can call without signing in: downloads, updates, billing's return page
// and the anonymous usage heartbeat.

import { donePage } from '../billing'
import { FILES, LATEST_PAGE, latestFile, latestVersion, releaseFile } from '../downloads'
import { countDownload, updatePayload } from '../download-stats'
import type { App } from '../env'
import { networkOf, within } from '../rate-limit'
import { recordUpdateCheck, updateCheckPlatform } from '../update-checks'
import { Heartbeat, recordHeartbeat } from '../usage-stats'

/** The Windows installers the Store may fetch: Forge-Setup-<version>-<arch>.exe. */
const STORE_FILE = /^Forge-Setup-\d+\.\d+\.\d+-(x64|arm64)\.exe$/

/** Registers the routes that need no sign-in. */
export function publicRoutes(app: App): void {
  app.get('/', (c) => c.json({ ok: true, service: 'forge-cloud' }))

  // Installer downloads for the website (public, no sign-in): /download/mac-arm64 etc.
  // Each one redirects to that installer on the latest GitHub release.
  app.get('/download', async (c) => {
    const version = await latestVersion()
    return c.json({
      version,
      files: Object.fromEntries(
        Object.entries(FILES).map(([k, v]) => [
          k,
          {
            file: version ? v.file(version) : null,
            label: v.label,
            url: new URL(`/download/${k}`, c.req.url).href
          }
        ])
      )
    })
  })
  app.get('/download/:target', async (c) => {
    const target = c.req.param('target')
    if (!Object.hasOwn(FILES, target)) return c.json({ error: 'Unknown download.' }, 404)
    const item = FILES[target]
    const version = await latestVersion()
    if (await within(c.env.COUNT_LIMIT, networkOf(c.req.raw)))
      await countDownload(c.env, c.req.raw, { kind: 'install', target, version })
    // GitHub unreachable: its releases page still lists every installer.
    return c.redirect(version ? releaseFile(version, item.file(version)) : LATEST_PAGE, 302)
  })

  // The Microsoft Store takes a versioned installer address that must not redirect, and
  // GitHub's release links do. /store/<version>/<file> streams that release's Windows
  // installer instead (ranges pass through, so a download can resume).
  app.on(['GET', 'HEAD'], '/store/:version/:file', async (c) => {
    const version = c.req.param('version')
    const file = c.req.param('file')
    if (!/^\d+\.\d+\.\d+$/.test(version) || !STORE_FILE.test(file))
      return c.json({ error: 'Unknown installer.' }, 404)
    const range = c.req.header('range')
    const upstream = await fetch(releaseFile(version, file), {
      method: c.req.method,
      redirect: 'follow',
      headers: { 'User-Agent': 'forge-cloud', ...(range ? { Range: range } : {}) }
    })
    if (!upstream.ok) return c.json({ error: 'No such installer.' }, 404)
    if (c.req.method === 'GET' && !range && (await within(c.env.COUNT_LIMIT, networkOf(c.req.raw))))
      await countDownload(c.env, c.req.raw, {
        kind: 'install',
        target: `store-${file.endsWith('-arm64.exe') ? 'windows-arm64' : 'windows-x64'}`,
        version
      })
    const headers = new Headers({
      'Content-Type': 'application/octet-stream',
      'Content-Disposition': `attachment; filename="${file}"`,
      'Cache-Control': 'public, max-age=86400'
    })
    for (const name of [
      'Content-Length',
      'Content-Range',
      'Accept-Ranges',
      'ETag',
      'Last-Modified'
    ]) {
      const value = upstream.headers.get(name)
      if (value) headers.set(name, value)
    }
    return new Response(c.req.method === 'HEAD' ? null : upstream.body, {
      status: upstream.status,
      headers
    })
  })

  // Updates for installed copies of Forge (electron-updater's "generic" feed): the
  // latest*.yml files and the installers of the latest GitHub release, by name.
  app.get('/updates/:file', async (c) => {
    const file = c.req.param('file')
    if (!/^[A-Za-z0-9._-]{1,120}$/.test(file) || file.startsWith('.'))
      return c.json({ error: 'Unknown file.' }, 404)
    // Only the installer itself counts as an update, not the small files the updater checks first.
    // One network adds to the counts only so often: the install id is whatever the caller
    // sends, so without this anyone could add rows (and stored keys) without end.
    const counted = await within(c.env.COUNT_LIMIT, networkOf(c.req.raw))
    const payload = updatePayload(file)
    if (payload && counted) await countDownload(c.env, c.req.raw, { kind: 'update', ...payload })
    // The update feed itself: one check from an installed copy (any version), counted
    // per network and day without keeping the address.
    const platform = updateCheckPlatform(file)
    if (platform && counted) {
      const counting = recordUpdateCheck(
        c.env.FORGE_UPDATE_CHECKS,
        c.env.VISIT_SALT,
        c.req.raw,
        platform
      ).catch(() => undefined)
      try {
        c.executionCtx.waitUntil(counting)
      } catch {
        // No execution context (tests): the count still finishes on its own.
      }
    }
    return c.redirect(latestFile(file), 302)
  })

  // Where Stripe sends people back after paying or managing billing (no sign-in needed).
  app.get('/billing/done', (c) => c.html(donePage(c.req.query('status'))))

  /* ---------- anonymous usage heartbeat (no sign-in) ---------- */

  // Registered before the sign-in check (index.ts), so installed copies can send it without one.
  app.post('/v1/heartbeat', async (c) => {
    const body = Heartbeat.safeParse(await c.req.json().catch(() => null))
    if (!body.success) return c.json({ error: 'Bad heartbeat.' }, 400)
    // The same answer whether it was counted or over a limit.
    if (!(await within(c.env.COUNT_LIMIT, networkOf(c.req.raw)))) return c.body(null, 204)
    const cf = (c.req.raw as Request & { cf?: { country?: string } }).cf
    await recordHeartbeat(c.env, body.data, {
      ip: c.req.header('cf-connecting-ip') ?? '',
      country: cf?.country ?? 'XX'
    })
    return c.body(null, 204)
  })
}
