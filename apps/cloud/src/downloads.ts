// Public download links for the Forge installers. The files live on the repo's
// GitHub Releases (made by .github/workflows/release.yml); publishing a draft
// release makes it the "latest" one, which these links then point to. The links
// on the website never change.

export const REPO = 'adolfokrah/forge'
const RELEASES = `https://github.com/${REPO}/releases`

export const FILES: Record<string, { file: (version: string) => string; label: string }> = {
  'mac-arm64': { file: (v) => `Forge-${v}-arm64.dmg`, label: 'macOS (Apple Silicon)' },
  'mac-x64': { file: (v) => `Forge-${v}-x64.dmg`, label: 'macOS (Intel)' },
  'windows-x64': { file: (v) => `Forge-Setup-${v}-x64.exe`, label: 'Windows (64-bit)' },
  'linux-appimage': { file: (v) => `Forge-${v}-x86_64.AppImage`, label: 'Linux (AppImage)' },
  'linux-deb': { file: (v) => `forge_${v}_amd64.deb`, label: 'Linux (Debian/Ubuntu)' }
}

/** Where to send people when the latest release can't be looked up: its page on GitHub. */
export const LATEST_PAGE = `${RELEASES}/latest`

const CACHE_KEY = 'https://forge-cloud.internal/latest-release'
const CACHE_SECONDS = 300

/**
 * The latest published release's version ("0.1.2"), or null when GitHub can't say.
 * Read from where github.com/…/releases/latest redirects to (no API rate limit),
 * and cached for five minutes.
 */
export async function latestVersion(): Promise<string | null> {
  const cache = caches.default
  const hit = await cache.match(CACHE_KEY)
  if (hit) return hit.text()

  const res = await fetch(LATEST_PAGE, {
    method: 'HEAD',
    redirect: 'manual',
    headers: { 'User-Agent': 'forge-cloud' }
  })
  const tag = res.headers.get('Location')?.match(/\/releases\/tag\/v?([^/?#]+)$/)?.[1]
  if (!tag) return null
  await cache.put(
    CACHE_KEY,
    new Response(tag, { headers: { 'Cache-Control': `max-age=${CACHE_SECONDS}` } })
  )
  return tag
}

/** A file of the given release on GitHub. */
export function releaseFile(version: string, file: string): string {
  return `${RELEASES}/download/v${version}/${encodeURIComponent(file)}`
}

/** A file of whichever release is latest (for installed copies checking for updates). */
export function latestFile(file: string): string {
  return `${RELEASES}/latest/download/${encodeURIComponent(file)}`
}
