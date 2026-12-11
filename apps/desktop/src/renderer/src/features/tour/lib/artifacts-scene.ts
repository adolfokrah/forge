// Artifacts clip, like the website's hero video: pick the hero in the preview, ask for three
// layouts, retype one on the board, build it, and see it live.
import type { BakeryState } from './bakery'
import { BUILT } from './bakery'
import { valueAt, type SceneScript } from './timeline'

export const OLD_HEADLINE = 'Bread worth waking up for.'
export const NEW_HEADLINE = 'Fresh every single morning.'

/** When things happen in the Artifacts clip (seconds). */
export const ART = {
  pickTool: 1.6,
  hovering: 2.4,
  picked: 3.1,
  attached: 4.2,
  prompt: 'Explore 3 different layouts for this hero',
  typing: [4.8, 7],
  sent: 7.6,
  /** Forge opens the board when it starts sketching. */
  board: 8,
  sketchSteps: [
    { at: 7.9, label: 'Reading the hero section', added: 0 },
    { at: 8.6, label: 'Sketching “Bold”', added: 0 },
    { at: 9.4, label: 'Sketching “Split”', added: 0 },
    { at: 10.2, label: 'Sketching “Editorial”', added: 0 }
  ],
  sketchDone: 12,
  frames: [
    { id: 'bold', name: 'Hero · Bold', at: 8.8, drawn: 10.4 },
    { id: 'split', name: 'Hero · Split', at: 9.6, drawn: 11.2 },
    { id: 'editorial', name: 'Hero · Editorial', at: 10.4, drawn: 12 }
  ],
  sketchReply: 12.2,
  selected: 13.2,
  retypeClick: 14.6,
  retyping: [15, 16.6],
  editsBar: 16.8,
  editsSent: 17.6,
  editSteps: [{ at: 17.9, label: 'Updating the frame', added: 2 }],
  editDone: 18.8,
  editReply: 19,
  buildOpen: 19.9,
  started: 21.6,
  buildSteps: [
    { at: 21.9, label: 'Home page hero', added: 58 },
    { at: 23, label: 'Checking it in the browser', added: 0 }
  ],
  built: 24.2,
  builtReply: 24.4,
  /** The "Open in the Preview" card under the reply, and the click that opens it. */
  card: 25.7,
  previewTab: 26.6,
  replies: {
    sketched:
      'Three layouts are on the board. Your site hasn’t changed: pick one and I’ll build it.',
    edited: 'Done. The frame has your new headline.',
    built: 'Built “Hero · Bold” into your home page. Saved in History, so you can undo it.'
  },
  edit: `Change “${OLD_HEADLINE}” to “${NEW_HEADLINE}”.`,
  buildAsk:
    'Build this into the site, replacing what it replaces, and use its colors and fonts across the site.'
} as const

/** Where each frame sits on the board, in the frame's own pixels (1280 wide). */
export const FRAME_AT: Record<string, { x: number; y: number }> = {
  bold: { x: 0, y: 0 },
  split: { x: 1400, y: 0 },
  editorial: { x: 2800, y: 0 }
}
export const FRAME_W = 1280
export const FRAME_H = 460

/** The board's zoom over time: all three frames, then in close on the one picked. */
const BOARD_VIEW = [
  { at: 0, value: [20, 150, 0.21] },
  { at: ART.selected + 0.1, value: [20, 150, 0.21] },
  { at: ART.selected + 0.9, value: [18, 130, 0.44] }
]

/** The board's view at `t`: where the world's corner sits, and its zoom. */
export function boardViewAt(t: number): { x: number; y: number; z: number } {
  const [x, y, z] = valueAt(BOARD_VIEW, t)
  return { x, y, z }
}

/** The headline in the picked frame at `t`, as it's retyped. */
export function headlineAt(t: number): string {
  const [start, end] = ART.retyping
  if (t < start) return OLD_HEADLINE
  return NEW_HEADLINE.slice(
    0,
    Math.round(Math.min(1, (t - start) / (end - start)) * NEW_HEADLINE.length)
  )
}

/** The site in the preview: as built, then with the bold hero once it's built. */
export function artSiteAt(t: number): BakeryState {
  return t >= ART.built
    ? { ...BUILT, heroVariant: 'bold', headline: NEW_HEADLINE }
    : { ...BUILT, heroVariant: 'editorial', headline: OLD_HEADLINE }
}

export const ART_SCRIPT: SceneScript = {
  camera: [
    { at: 0, to: null, zoom: 1 },
    { at: 0.8, to: null, zoom: 1 },
    { at: 1.3, to: 'pick-tool', zoom: 2.2 },
    { at: 1.9, to: 'pick-tool', zoom: 2.2 },
    { at: 2.5, to: 'preview', zoom: 1.35 },
    { at: 3.4, to: 'preview', zoom: 1.35 },
    { at: 3.9, to: 'pick-attach', zoom: 2 },
    { at: 4.3, to: 'pick-attach', zoom: 2 },
    { at: 4.8, to: 'composer', zoom: 2.3 },
    { at: 7.6, to: 'composer', zoom: 2.3 },
    { at: 8.2, to: null, zoom: 1 },
    { at: 8.8, to: 'art-board', zoom: 1.3 },
    { at: 12.6, to: 'art-board', zoom: 1.3 },
    { at: 13.6, to: 'frame-bold', zoom: 1.5 },
    { at: 14.2, to: 'frame-bold', zoom: 1.5 },
    { at: 14.8, to: 'frame-headline', zoom: 2 },
    { at: 16.6, to: 'frame-headline', zoom: 2 },
    { at: 17, to: 'art-edits', zoom: 2 },
    { at: 17.7, to: 'art-edits', zoom: 2 },
    { at: 18.2, to: 'chat-last', zoom: 2 },
    { at: 19.1, to: 'chat-last', zoom: 2 },
    { at: 19.6, to: 'frame-bold', zoom: 1.5 },
    { at: 20.2, to: 'build-dialog', zoom: 1.6 },
    { at: 21.6, to: 'build-dialog', zoom: 1.6 },
    { at: 22.2, to: 'chat-last', zoom: 2 },
    { at: 26.6, to: 'chat-last', zoom: 2 },
    { at: 27.2, to: 'preview', zoom: 1.3 },
    { at: 28.8, to: 'preview', zoom: 1.3 },
    { at: 29.4, to: null, zoom: 1 }
  ],
  cursor: [
    { at: 0, to: { x: 980, y: 560 } },
    { at: 1.2, to: 'pick-tool' },
    { at: 1.8, to: 'pick-tool' },
    { at: 2.4, to: { x: 760, y: 300 } },
    { at: 2.9, to: 'hero-pick' },
    { at: 3.3, to: 'hero-pick' },
    { at: 3.9, to: 'pick-attach' },
    { at: 4.3, to: 'pick-attach' },
    { at: 4.7, to: 'composer' },
    { at: 7, to: 'composer' },
    { at: 7.4, to: 'send' },
    { at: 7.9, to: 'send' },
    { at: 8.8, to: { x: 640, y: 330 } },
    { at: 12.6, to: 'frame-bold' },
    { at: 13.4, to: 'frame-bold' },
    { at: 14.4, to: 'frame-headline' },
    { at: 16.8, to: 'frame-headline' },
    { at: 17.3, to: 'send-edits' },
    { at: 17.8, to: 'send-edits' },
    { at: 18.4, to: { x: 260, y: 420 } },
    { at: 19, to: { x: 260, y: 420 } },
    { at: 19.6, to: 'build-this' },
    { at: 20, to: 'build-this' },
    { at: 21.3, to: 'start-building' },
    { at: 21.8, to: 'start-building' },
    { at: 22.4, to: { x: 260, y: 420 } },
    { at: 25.8, to: { x: 260, y: 420 } },
    { at: 26.2, to: 'page-card' },
    { at: 26.8, to: 'page-card' },
    { at: 27.8, to: { x: 820, y: 420 } },
    { at: 29.6, to: { x: 980, y: 560 } }
  ],
  clicks: [1.6, 3.1, 4.2, 4.7, 7.6, 13.2, 14.6, 17.6, 19.9, 21.6, 26.6],
  chapters: [
    { at: 0, label: 'Pick a section' },
    { at: 7.6, label: 'Explore layouts' },
    { at: 13, label: 'Edit one' },
    { at: 19.4, label: 'Build it' },
    { at: 25.6, label: 'See it live' }
  ]
}
