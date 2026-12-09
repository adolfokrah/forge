import { AwsClient } from 'aws4fetch'

// Public download links for the Forge installers. The files live in a private
// S3-compatible bucket (Railway, "forge-downloads");
// each click gets a fresh signed link that expires in an hour, so the bucket's
// keys stay here and the link on the website never changes.

export interface DownloadEnv {
  DL_ENDPOINT: string
  DL_BUCKET: string
  DL_REGION: string
  DL_ACCESS_KEY_ID: string
  DL_SECRET_ACCESS_KEY: string
}

/** The current release. Update when new installers are uploaded. */
export const VERSION = '0.1.0'

export const FILES: Record<string, { file: string; label: string }> = {
  'mac-arm64': { file: `Forge-${VERSION}-arm64.dmg`, label: 'macOS (Apple Silicon)' },
  'mac-x64': { file: `Forge-${VERSION}-x64.dmg`, label: 'macOS (Intel)' },
  'windows-x64': { file: `Forge-Setup-${VERSION}-x64.exe`, label: 'Windows (64-bit)' },
  'linux-appimage': { file: `Forge-${VERSION}-x86_64.AppImage`, label: 'Linux (AppImage)' },
  'linux-deb': { file: `forge_${VERSION}_amd64.deb`, label: 'Linux (Debian/Ubuntu)' }
}

/** A signed, one-hour link to an installer in the bucket. */
export async function signedDownload(env: DownloadEnv, file: string): Promise<string> {
  const aws = new AwsClient({
    accessKeyId: env.DL_ACCESS_KEY_ID,
    secretAccessKey: env.DL_SECRET_ACCESS_KEY,
    service: 's3',
    region: env.DL_REGION || 'auto'
  })
  const url = new URL(`${env.DL_ENDPOINT.replace(/\/$/, '')}/${env.DL_BUCKET}/releases/${VERSION}/${file}`)
  url.searchParams.set('X-Amz-Expires', '3600')
  const signed = await aws.sign(new Request(url, { method: 'GET' }), { aws: { signQuery: true } })
  return signed.url
}
