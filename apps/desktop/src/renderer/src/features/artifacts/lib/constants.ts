import type { ArtifactNoteKind, ArtifactSize } from '@shared/models'
import type { Edge } from '../types'
import type { IconName } from '@renderer/lib/icons'

/** Ready-made animation notes. */
export const MOTIONS = [
  'Fade up as it scrolls into view',
  'Stagger: items appear one after another',
  'Parallax: the image moves slower than the page',
  'Lift slightly with a shadow on hover',
  'Count up the numbers when they appear',
  'Scroll sideways continuously (marquee)'
]

/** Every side and corner a frame resizes by. */
export const EDGES: Edge[] = ['l', 'r', 't', 'b', 'lt', 'rt', 'lb', 'rb']

/** The draw tool's inks. */
export const INKS = ['#111111', '#e5484d', '#0b72e7']

/** How each kind of note is named and shown. */
export const KIND: Record<ArtifactNoteKind, { label: string; icon: IconName }> = {
  animation: { label: 'Animation', icon: 'play-circle' },
  rule: { label: 'Rule', icon: 'shield' },
  comment: { label: 'Comment', icon: 'comment' }
}

/** A frame size, as the board names it. */
export const SIZE_LABEL: Record<ArtifactSize, string> = {
  desktop: 'Desktop 1280',
  tablet: 'Tablet 768',
  phone: 'Phone 390',
  section: 'Section'
}

/** A new frame's size before anything is in it (same as the main process's). */
export const NEW_SIZE: Record<ArtifactSize, { w: number; h: number }> = {
  desktop: { w: 1280, h: 800 },
  tablet: { w: 768, h: 1024 },
  phone: { w: 390, h: 800 },
  section: { w: 1280, h: 560 }
}

/** The frame tool's sizes: id, name and width, as the dock's menu lists them. */
export const NEW_FRAME_SIZES: [ArtifactSize, string, string][] = [
  ['desktop', 'Desktop', '1280'],
  ['tablet', 'Tablet', '768'],
  ['phone', 'Phone', '390'],
  ['section', 'Section only', '1280']
]

/** Where the frame tool's size is remembered. */
export const FRAME_SIZE_KEY = 'forge.artifacts.frameSize'
/** Requests the empty board offers to start from. */
export const EXAMPLES = [
  'Show me 3 directions for the homepage hero',
  'Sketch the pricing page, one light and one dark',
  'What could the menu look like on a phone?'
]

/** Pages Forge keeps for itself: frames can't be moved there. */
export const SYSTEM_PAGES = ['site-style', 'components']

/** Icons a page can have (names in lib/icons.ts). */
export const PAGE_ICONS = [
  'file',
  'home',
  'tag',
  'credit-card',
  'package',
  'account',
  'organization',
  'mail',
  'info',
  'book',
  'note',
  'question',
  'star-full',
  'heart',
  'rocket',
  'globe',
  'calendar',
  'gift',
  'graph',
  'device-mobile',
  'shield',
  'lock',
  'settings-gear',
  'comment-discussion',
  'bell',
  'location',
  'megaphone',
  'briefcase',
  'mortar-board',
  'beaker'
] as const satisfies readonly IconName[]

/** A ready-made animation note's short name, for the menu (the text before any " as it…"). */
export const motionName = (m: string): string =>
  m.split(':')[0].replace(/ as it.*| with .*| when .*| continuously.*/, '')

/** The Site style's font list, by kind. */
export const FONT_KINDS = [
  ['Sans', 'sans'],
  ['Display', 'display'],
  ['Serif', 'serif'],
  ['Mono', 'mono']
] as const
