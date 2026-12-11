import { POINT_ICONS } from '../content/home'

/** The icon path for a showcase point, picked by what it's about; a tick when nothing fits. */
export const pointIconPath = (text: string): string =>
  POINT_ICONS.find(([re]) => re.test(text))?.[1] ?? 'M5 10.5l3 3 7-7.5'
