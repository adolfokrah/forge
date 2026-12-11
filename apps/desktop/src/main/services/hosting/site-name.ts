import { cloud } from './cloud-client'

/** A web-safe site name made from the project's name (lowercase, dashes, up to 40 letters). */
export function suggestName(projectName: string): string {
  return (
    projectName
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40)
      .replace(/-+$/, '') || 'my-site'
  )
}

/** Asks Forge Cloud whether a site name is free (or already the person's). */
export async function checkName(
  name: string
): Promise<{ available: boolean; mine: boolean; reason: string | null; url: string }> {
  return cloud(`/v1/names/${encodeURIComponent(name)}`)
}
