import type { InstallFile } from './install-links'
import { ALL_OS, type Os } from './os'

/** What the install page's address can say: the system, the file, and whether to start it. */
export type Search = { os?: Os; file?: InstallFile; download?: boolean }

/** Reads the install page's address (`?os=mac&download=1`), dropping anything it doesn't know. */
export function readSearch(query: string): Search {
  const s = new URLSearchParams(query)
  const os = s.get('os')
  const file = s.get('file')
  return {
    os: ALL_OS.includes(os as Os) ? (os as Os) : undefined,
    file: file === 'intel' || file === 'deb' ? file : undefined,
    download: s.get('download') === '1' || s.get('download') === 'true' ? true : undefined
  }
}
