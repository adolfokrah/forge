import type { Os } from '../../lib/os'
import { AppleIcon } from './AppleIcon'
import { LinuxIcon } from './LinuxIcon'
import { WindowsIcon } from './WindowsIcon'

/** Each system's mark. */
export const OS_ICON: Record<Os, typeof AppleIcon> = {
  mac: AppleIcon,
  windows: WindowsIcon,
  linux: LinuxIcon
}
