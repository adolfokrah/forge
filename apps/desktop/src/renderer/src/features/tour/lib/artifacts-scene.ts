// Design clip, like the website's hero video: pick the hero in the preview, ask for three
// layouts, open the board from the design card, retype one, build it, and see it live.
import type { BakeryState } from './bakery'
import { BUILT } from './bakery'
import { valueAt, type SceneScript } from './timeline'

export const OLD_HEADLINE = 'Bread worth waking up for.'
export const NEW_HEADLINE = 'Fresh every single morning.'

/** When things happen in the Design clip (script seconds; it plays slower, see PACE). */
export const ART = {
  pickTool: 1.6,
  hovering: 2.4,
  picked: 3.1,
  attached: 4.2,
  prompt: 'Explore 3 different layouts for this hero',
  typing: [5.7, 8.2],
  sent: 8.6,
  sketchSteps: [
    { at: 8.9, label: 'Reading the hero section', added: 0 },
    { at: 9.6, label: 'Sketching “Bold”', added: 0 },
    { at: 10.4, label: 'Sketching “Split”', added: 0 },
    { at: 11.2, label: 'Sketching “Editorial”', added: 0 }
  ],
  sketchDone: 13,
  frames: [
    { id: 'bold', name: 'Hero · Bold', at: 9.8, drawn: 11.4 },
    { id: 'split', name: 'Hero · Split', at: 10.6, drawn: 12.2 },
    { id: 'editorial', name: 'Hero · Editorial', at: 11.4, drawn: 13 }
  ],
  sketchReply: 13.2,
  /** The design card under the reply, and the click that opens the board. */
  designCard: 13.6,
  board: 14.6,
  selected: 15.6,
  retypeClick: 17,
  retyping: [17.4, 18.8],
  editsBar: 19,
  editsSent: 19.6,
  editSteps: [{ at: 19.9, label: 'Updating the frame', added: 2 }],
  editDone: 20.6,
  editReply: 20.8,
  buildOpen: 21.6,
  started: 23,
  buildSteps: [
    { at: 23.3, label: 'Home page hero', added: 58 },
    { at: 24.2, label: 'Checking it in the browser', added: 0 }
  ],
  built: 25.2,
  builtReply: 25.4,
  /** The page card under the reply, and the click that opens the site's tab. */
  card: 26.2,
  previewTab: 27.4,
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
/** The design card draws a frame scaled to 520px wide, like the app's card. */
export const DESIGN_CARD_SCALE = 520 / FRAME_W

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
    { at: 1.3, to: '[title="Annotate the page"]', zoom: 2.2 },
    { at: 1.9, to: '[title="Annotate the page"]', zoom: 2.2 },
    { at: 2.5, to: 'preview', zoom: 1.25 },
    { at: 3.4, to: 'preview', zoom: 1.25 },
    { at: 3.9, to: 'pick-attach', zoom: 2 },
    { at: 4.3, to: 'pick-attach', zoom: 2 },
    { at: 4.8, to: null, zoom: 1 },
    { at: 5.5, to: 'composer', zoom: 2 },
    { at: 8.6, to: 'composer', zoom: 2 },
    { at: 9.1, to: null, zoom: 1 },
    { at: 13.6, to: null, zoom: 1 },
    { at: 14, to: 'design-card', zoom: 1.8 },
    { at: 14.6, to: 'design-card', zoom: 1.8 },
    { at: 15, to: null, zoom: 1 },
    { at: 15.2, to: 'art-board', zoom: 1.3 },
    { at: 15.4, to: 'art-board', zoom: 1.3 },
    { at: 16, to: 'frame-bold', zoom: 1.5 },
    { at: 16.6, to: 'frame-bold', zoom: 1.5 },
    { at: 17.2, to: 'frame-headline', zoom: 2 },
    { at: 18.8, to: 'frame-headline', zoom: 2 },
    { at: 19.1, to: 'art-edits', zoom: 2 },
    { at: 19.6, to: 'art-edits', zoom: 2 },
    { at: 20.1, to: null, zoom: 1 },
    { at: 20.8, to: null, zoom: 1 },
    { at: 21.3, to: 'frame-bold', zoom: 1.5 },
    { at: 21.8, to: 'build-dialog', zoom: 1.6 },
    { at: 23, to: 'build-dialog', zoom: 1.6 },
    { at: 23.5, to: null, zoom: 1 },
    { at: 26.2, to: null, zoom: 1 },
    { at: 26.8, to: 'page-card', zoom: 1.8 },
    { at: 27.4, to: 'page-card', zoom: 1.8 },
    { at: 28, to: 'preview', zoom: 1.2 },
    { at: 29, to: 'preview', zoom: 1.2 },
    { at: 29.6, to: null, zoom: 1 }
  ],
  cursor: [
    { at: 0, to: { x: 980, y: 560 } },
    { at: 1.2, to: '[title="Annotate the page"]' },
    { at: 1.8, to: '[title="Annotate the page"]' },
    { at: 2.4, to: { x: 760, y: 300 } },
    { at: 2.9, to: 'hero-pick' },
    { at: 3.3, to: 'hero-pick' },
    { at: 3.9, to: 'pick-attach' },
    { at: 4.7, to: 'pick-attach' },
    { at: 5.5, to: 'composer' },
    { at: 8, to: 'composer' },
    { at: 8.4, to: 'send' },
    { at: 8.9, to: 'send' },
    { at: 9.6, to: { x: 600, y: 420 } },
    { at: 13.6, to: { x: 600, y: 420 } },
    { at: 14.3, to: 'design-card' },
    { at: 14.8, to: 'design-card' },
    { at: 15.5, to: 'frame-bold' },
    { at: 15.8, to: 'frame-bold' },
    { at: 16.8, to: 'frame-headline' },
    { at: 18.8, to: 'frame-headline' },
    { at: 19.3, to: 'send-edits' },
    { at: 19.8, to: 'send-edits' },
    { at: 20.4, to: { x: 600, y: 420 } },
    { at: 21, to: { x: 600, y: 420 } },
    { at: 21.4, to: 'build-this' },
    { at: 21.8, to: 'build-this' },
    { at: 22.7, to: 'start-building' },
    { at: 23.2, to: 'start-building' },
    { at: 23.7, to: { x: 600, y: 420 } },
    { at: 26.2, to: { x: 600, y: 420 } },
    { at: 26.9, to: 'page-card' },
    { at: 27.5, to: 'page-card' },
    { at: 28.4, to: { x: 820, y: 420 } },
    { at: 29.6, to: { x: 980, y: 560 } }
  ],
  clicks: [1.6, 3.1, 4.2, 5.5, 8.6, 14.6, 15.6, 17, 19.6, 21.6, 23, 27.4],
  chapters: [
    { at: 0, label: 'Pick a section' },
    { at: 8.6, label: 'Explore layouts' },
    { at: 13.6, label: 'Open the board' },
    { at: 15.4, label: 'Edit one' },
    { at: 21.2, label: 'Build it' },
    { at: 26.2, label: 'See it live' }
  ],
  // From when the camera has eased out after each request until its reply is done.
  streaming: [
    [9.1, 13.6],
    [20.1, 20.8],
    [23.5, 26.2]
  ]
}
