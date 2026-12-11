import type { InstallFile } from './install-links'
import { ALL_OS, type Os } from './os'

/** What the install page's address can say: the system, the file, and whether to start it. */
export type Search = { os?: Os; file?: InstallFile; download?: boolean }

/** Reads the install page's search params, dropping anything it doesn't know. */
export const validateSearch = (s: Record<string, unknown>): Search => ({
  os: ALL_OS.includes(s.os as Os) ? (s.os as Os) : undefined,
  file: s.file === 'intel' || s.file === 'deb' ? s.file : undefined,
  download: s.download === 1 || s.download === '1' || s.download === true ? true : undefined
})
