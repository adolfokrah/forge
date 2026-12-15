import type { InstallFile } from '../lib/install-links'
import { STORE_WINDOWS, type Os } from '../lib/os'

/** Every installer, for "Download didn't start?" (the Store listing opens, not downloads). */
export const FILES: { os: Os; file: InstallFile; name: string; detail: string }[] = [
  { os: 'mac', file: 'default', name: 'Mac', detail: 'Apple silicon · .dmg' },
  { os: 'mac', file: 'intel', name: 'Mac', detail: 'Intel · .dmg' },
  ...(STORE_WINDOWS
    ? [
        {
          os: 'windows' as const,
          file: 'store' as const,
          name: 'Windows',
          detail: 'Microsoft Store'
        }
      ]
    : []),
  { os: 'windows', file: 'default', name: 'Windows', detail: '64-bit installer · .exe' },
  { os: 'linux', file: 'default', name: 'Linux', detail: 'AppImage' },
  { os: 'linux', file: 'deb', name: 'Linux', detail: 'Debian / Ubuntu · .deb' }
]
