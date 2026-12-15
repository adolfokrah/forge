import manifest from 'material-icon-theme/dist/material-icons.json'
import { materialIconId, type IconManifest } from './file-icons'

// VS Code's Material Icon Theme: its manifest, and its icons as files next to the app
// (each loads only when shown).
const ICONS = import.meta.glob<string>(
  '../../../../../../node_modules/material-icon-theme/icons/*.svg',
  {
    query: '?no-inline',
    import: 'default',
    eager: true
  }
)

const urlById = new Map(
  Object.entries(ICONS).map(([path, url]) => [
    path
      .split('/')
      .pop()!
      .replace(/\.svg$/, ''),
    url
  ])
)

/** Where an icon id's picture is (its definition's file), or null. */
function iconUrl(id: string): string | null {
  const def = (manifest.iconDefinitions as Record<string, { iconPath: string }>)[id]
  const file = def?.iconPath
    .split('/')
    .pop()
    ?.replace(/\.svg$/, '')
  return (file && urlById.get(file)) ?? null
}

/** The picture VS Code shows for this file or folder. */
export function materialIconUrl(
  name: string,
  kind: 'file' | 'dir',
  opts: { open?: boolean; light?: boolean } = {}
): string | null {
  return iconUrl(materialIconId(manifest as unknown as IconManifest, name, kind, opts))
}
