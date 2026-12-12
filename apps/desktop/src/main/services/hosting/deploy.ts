import { readFile } from 'fs/promises'
import { extname, join, relative } from 'path'
import type { PublishedSite } from '@shared/models'
import { readEnv } from '../settings/project-settings'
import { build } from './build'
import { progress } from './build-step'
import { cloud } from './cloud-client'
import { pageFingerprints } from './env-status'
import { checkLive } from './live-check'
import { findLeaks, serverSecrets } from './secrets'
import { exists, manifestFor, TYPES } from './site-files'
import { currentVersion, publishedSite, remember } from './site-record'
import { assetsDir } from './worker-config'

// Publishing to Forge hosting (Forge Cloud on Cloudflare). The app builds the site,
// sends Forge Cloud the file list, uploads the files straight to Cloudflare with
// the short-lived upload token Forge Cloud returns, then asks Forge Cloud to put
// the site live. No Forge or Cloudflare keys live in the app; the caller is
// identified by their GitHub sign-in.

/* ---------- publish ---------- */

/** Builds the project, uploads it and puts it live at `name`. */
export async function publish(
  projectId: string,
  dir: string,
  name: string
): Promise<PublishedSite> {
  const built = await build(projectId, dir)
  // Every way of finding the files folder ends here: it must really be inside the project,
  // so a committed link (dist -> ~/.aws) can't publish files from elsewhere on the computer.
  const root = await assetsDir(dir, dir, relative(dir, built.assets))
  progress(projectId, 'Getting your files ready…')
  const assets = await manifestFor(root, built.asIs)
  const secrets = built.worker ? await serverSecrets(dir) : {}
  const leaks = await findLeaks(assets, await serverSecrets(dir))
  if (leaks.length)
    throw new Error(
      `Forge stopped the publish: ${leaks.slice(0, 2).join(', ')} would make a secret public. It has to stay in server code only.`
    )
  const manifest = Object.fromEntries(assets.map((a) => [a.path, { hash: a.hash, size: a.size }]))

  const start = await cloud<{ jwt: string; buckets: string[][]; uploadUrl: string }>(
    `/v1/sites/${encodeURIComponent(name)}/deploy/start`,
    { method: 'POST', body: JSON.stringify({ manifest }) }
  )

  // Upload what Cloudflare doesn't have yet, straight to Cloudflare.
  const byHash = new Map(assets.map((a) => [a.hash, a]))
  let completion = start.jwt
  let done = 0
  const total = start.buckets.reduce((n, b) => n + b.length, 0)
  for (const bucket of start.buckets) {
    progress(projectId, `Uploading files (${done} of ${total})…`)
    const form = new FormData()
    for (const hash of bucket) {
      const a = byHash.get(hash)
      if (!a) continue
      const b64 = (await readFile(a.file)).toString('base64')
      form.append(
        hash,
        new Blob([b64], {
          type: TYPES[extname(a.file).toLowerCase()] ?? 'application/octet-stream'
        }),
        hash
      )
    }
    const res = await fetch(start.uploadUrl, {
      method: 'POST',
      headers: { Authorization: `Bearer ${start.jwt}` },
      body: form
    })
    const body = (await res.json().catch(() => ({}))) as {
      result?: { jwt?: string }
      errors?: { message: string }[]
    }
    if (!res.ok)
      throw new Error(body.errors?.[0]?.message ?? `Uploading files failed (${res.status}).`)
    if (body.result?.jwt) completion = body.result.jwt
    done += bucket.length
  }

  progress(projectId, 'Putting it live…')
  const spa = !(await exists(join(root, '404.html')))
  const site = await cloud<{ url: string; name: string }>(
    `/v1/sites/${encodeURIComponent(name)}/deploy/finish`,
    {
      method: 'POST',
      body: JSON.stringify({
        jwt: completion,
        spa,
        projectId,
        worker: built.worker
          ? {
              mainModule: built.worker.mainModule,
              modules: built.worker.modules,
              compatibilityDate: built.worker.compatibilityDate,
              compatibilityFlags: built.worker.compatibilityFlags
            }
          : null,
        assetsConfig: built.worker?.assetsConfig ?? null,
        bindings: built.worker?.bindings ?? undefined,
        secrets
      })
    }
  )
  const published: PublishedSite = {
    name: site.name,
    url: site.url,
    publishedAt: new Date().toISOString(),
    commit: await currentVersion(dir),
    // So Settings can say which VITE_ values this publish built into the page.
    pageEnv: pageFingerprints(await readEnv(dir))
  }
  remember(projectId, published)
  // Live doesn't mean working: ask the site for its home page before saying so.
  progress(projectId, 'Checking the site…')
  const problem = await checkLive(site.url)
  progress(projectId, '')
  return { ...published, problem }
}

/** Takes the project's site down and forgets it. */
export async function unpublish(projectId: string): Promise<void> {
  const site = publishedSite(projectId)
  if (!site) return
  await cloud(`/v1/sites/${encodeURIComponent(site.name)}`, { method: 'DELETE' })
  remember(projectId, null)
}
