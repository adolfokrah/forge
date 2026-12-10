// How many people downloaded Forge: `pnpm downloads`.
//
// Always prints GitHub's own counts for each release file (all time; includes the
// website's download buttons, direct GitHub downloads and auto-updates). With
// FORGE_TOKEN set to a Forge sign-in (a ghu_ token of an admin listed in the
// Worker's ADMIN_GITHUB_IDS), it also prints Forge Cloud's counts for the last
// DAYS days (default 30): installs from the website vs updates, by installer,
// version and country.

import { execFileSync } from 'node:child_process'

const CLOUD = process.env.FORGE_CLOUD ?? 'https://forge-cloud.forge-live.workers.dev'
const days = Number(process.env.DAYS ?? 30)

const releases = JSON.parse(
  execFileSync('gh', ['api', 'repos/adolfokrah/forge/releases?per_page=100'], { encoding: 'utf8' })
)
const files = releases
  .filter((r) => !r.draft)
  .flatMap((r) =>
    r.assets
      .filter((a) => !/\.(yml|yaml|blockmap)$/i.test(a.name))
      .map((a) => ({ release: r.tag_name, file: a.name, downloads: a.download_count }))
  )
console.log('GitHub release downloads (all time)')
console.table(files)
const byRelease = {}
for (const f of files) byRelease[f.release] = (byRelease[f.release] ?? 0) + f.downloads
console.table(byRelease)
console.log(`Total: ${files.reduce((n, f) => n + f.downloads, 0)}\n`)

const token = process.env.FORGE_TOKEN
if (!token) {
  console.log(
    `For Forge Cloud's counts (installs vs updates, countries), set FORGE_TOKEN to an admin's Forge sign-in:\n  GET ${CLOUD}/v1/admin/downloads?days=${days}`
  )
} else {
  const res = await fetch(`${CLOUD}/v1/admin/downloads?days=${days}`, {
    headers: { Authorization: `Bearer ${token}` }
  })
  if (!res.ok) {
    console.error(`Forge Cloud said ${res.status}: ${await res.text()}`)
    process.exit(1)
  }
  const body = await res.json()
  if (!body.forge) {
    console.log('Forge Cloud counts are unavailable right now.')
  } else {
    console.log(`Forge Cloud, last ${body.days} days: ${body.forge.installs} installs, ${body.forge.updates} updates`)
    for (const k of ['daily', 'targets', 'versions', 'countries', 'referrers']) {
      console.log(`\nBy ${k}`)
      console.table(body.forge[k])
    }
  }
}
