import type { InstallFile } from './install-links'
import type { Os } from './os'

/** Every installer, for the download buttons' menu: the system, which file, and a short note. */
export const DOWNLOAD_CHOICES: { os: Os; file: InstallFile; label: string; note: string }[] = [
  { os: 'mac', file: 'default', label: 'Mac', note: 'Apple silicon (M1 and later)' },
  { os: 'mac', file: 'intel', label: 'Intel Mac', note: 'Macs with an Intel chip' },
  { os: 'windows', file: 'default', label: 'Windows', note: 'Windows 10 and later' },
  { os: 'linux', file: 'default', label: 'Linux', note: 'AppImage, runs on most systems' },
  { os: 'linux', file: 'deb', label: 'Linux (.deb)', note: 'Debian and Ubuntu' }
]
