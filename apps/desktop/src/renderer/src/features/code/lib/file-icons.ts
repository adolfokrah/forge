// Which icon VS Code's Material Icon Theme shows for a file or folder, read from the
// theme's own manifest (material-icon-theme's material-icons.json). Pure: the manifest
// is passed in, so this is tested with a small one.

/** The parts of the theme's manifest the lookup reads. */
export interface IconManifest {
  file: string
  folder: string
  folderExpanded: string
  fileNames: Record<string, string>
  fileExtensions: Record<string, string>
  languageIds: Record<string, string>
  folderNames: Record<string, string>
  folderNamesExpanded: Record<string, string>
  light?: Partial<
    Pick<
      IconManifest,
      'fileNames' | 'fileExtensions' | 'languageIds' | 'folderNames' | 'folderNamesExpanded'
    >
  >
}

/** Extensions VS Code knows by language rather than by extension in the manifest. */
const LANGUAGE_OF: Record<string, string> = {
  js: 'javascript',
  mjs: 'javascript',
  cjs: 'javascript',
  jsx: 'javascriptreact',
  ts: 'typescript',
  tsx: 'typescriptreact',
  json: 'json',
  html: 'html',
  css: 'css',
  md: 'markdown',
  yml: 'yaml',
  yaml: 'yaml'
}

/**
 * The icon's id for a file or folder, as VS Code picks it: the exact name first, then the
 * longest extension ("routeTree.gen.ts": gen.ts, then ts), then the language; the plain
 * file or folder icon when nothing matches. The light theme's own picks win in light mode.
 */
export function materialIconId(
  m: IconManifest,
  name: string,
  kind: 'file' | 'dir',
  opts: { open?: boolean; light?: boolean } = {}
): string {
  const lower = name.toLowerCase()
  const light = opts.light ? m.light : undefined
  if (kind === 'dir') {
    const names = opts.open ? 'folderNamesExpanded' : 'folderNames'
    return light?.[names]?.[lower] ?? m[names][lower] ?? (opts.open ? m.folderExpanded : m.folder)
  }
  const byName = light?.fileNames?.[lower] ?? m.fileNames[lower]
  if (byName) return byName
  const parts = lower.split('.')
  for (let i = 1; i < parts.length; i++) {
    const ext = parts.slice(i).join('.')
    const byExt = light?.fileExtensions?.[ext] ?? m.fileExtensions[ext]
    if (byExt) return byExt
  }
  const language = LANGUAGE_OF[parts.at(-1) ?? '']
  if (language) return light?.languageIds?.[language] ?? m.languageIds[language] ?? m.file
  return m.file
}
