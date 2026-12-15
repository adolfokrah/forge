import type { PreviewDevice } from '../types'
import type { IconName } from '@renderer/lib/icons'

/** The preview's widths, in the device toggle's order: value, icon, label. */
export const DEVICES: [PreviewDevice, IconName, string][] = [
  ['mobile', 'device-mobile', 'Phone'],
  ['desktop', 'device-desktop', 'Desktop']
]
