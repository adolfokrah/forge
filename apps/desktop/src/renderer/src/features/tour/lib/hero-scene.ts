// The website's hero video: from Home, one Strada project told as one story. Design sketches the whole
// website as pages on the board; those pages are built as the website, then as a mobile app;
// then a promo ad is made in Motion. Real seconds: it plays once, and holds its end.
import { valueAt, type Key, type SceneScript } from './timeline'

/** The board's pages, in order. */
const PAGES = 'Home, Shop, Product, Bag'

/** When things happen in the hero video (seconds). */
export const HERO = {
  /** Act 1: the whole site sketched in Design. */
  design: {
    prompt: 'Sketch the whole Strada website: home, shop, product page and bag',
    typing: [1.7, 6.1],
    sent: 6.5,
    steps: [
      { at: 6.8, label: 'Sketching “Home”', added: 0 },
      { at: 7.6, label: 'Sketching “Shop”', added: 0 },
      { at: 8.4, label: 'Sketching “Product”', added: 0 },
      { at: 9.2, label: 'Sketching “Bag”', added: 0 }
    ],
    done: 10.4,
    reply: 10.6,
    card: 11,
    /** The design card is clicked: the Design tab opens. */
    opened: 12.4
  },
  /** Act 2: the pages built as the website. */
  website: {
    /** Every page selected, then Build this, Website, Start building. */
    selected: 17,
    buildOpen: 18.2,
    pickAs: 19.3,
    started: 20.8,
    ask: `Build these as the website’s pages: ${PAGES}.`,
    todos: [
      { at: 21.1, text: 'Home page' },
      { at: 22, text: 'Shop and product pages' },
      { at: 22.9, text: 'Bag and checkout' },
      { at: 23.8, text: 'Check it in the browser' }
    ],
    done: 24.8,
    reply: 25,
    card: 25.3,
    opened: 26.7
  },
  /** Act 3: the same pages built as the mobile app. */
  mobile: {
    /** Back to the Design tab, then Build this, Mobile app, Start building. */
    designTab: 31.8,
    buildOpen: 35.4,
    pickAs: 36.6,
    started: 38,
    ask: `Build these as screens of the mobile app: ${PAGES}.`,
    todos: [
      { at: 38.3, text: 'Set up the app' },
      { at: 39.2, text: 'Shop and product screens' },
      { at: 40.1, text: 'Bag' },
      { at: 41, text: 'Check that it runs' }
    ],
    done: 42,
    reply: 42.2,
    card: 42.5,
    opened: 43.9,
    /** The code is scanned; a pair is opened, then added to the bag. */
    scanned: 45.4,
    product: 47,
    added: 48.8
  },
  /** Act 4: the promo ad in Motion. */
  video: {
    prompt: 'Make a 15-second promo ad for the Strada 02 drop',
    typing: [51.5, 54.8],
    sent: 55.2,
    todos: [
      { at: 55.5, text: 'Write the ad' },
      { at: 56.4, text: 'Pick the shots' },
      { at: 57.3, text: 'Cut to the beat' },
      { at: 58.2, text: 'Render a preview' }
    ],
    done: 59.2,
    reply: 59.4,
    card: 59.7,
    opened: 61.1,
    /** The ad starts playing in Motion. */
    plays: 61.4
  },
  replies: {
    sketched: 'The whole Strada site is on the board: home, shop, product page and bag.',
    built: 'Your Strada shop is live in the preview, built from those pages.',
    app: 'Your Strada app is ready, from the same pages. Scan the code to open it on your phone.',
    video: 'Your Strada 02 promo is ready: 15 seconds, with music.'
  },
  /** The video's whole length; it holds its last full shot for the end. */
  length: 75
} as const

/**
 * The board's pages and where they sit (the frame's own pixels, 1280 wide), in one row like
 * the real board. Each frame is as tall as its whole page.
 */
export const HERO_FRAMES = [
  { id: 'home', name: 'Home', x: 0, y: 0 },
  { id: 'shop', name: 'Shop', x: 1400, y: 0 },
  { id: 'product', name: 'Product', x: 2800, y: 0 },
  { id: 'bag', name: 'Bag', x: 4200, y: 0 }
] as const

/** What the AI gets in Build this: every page. */
export const HERO_BUILD_ROWS = HERO_FRAMES.map((f) => ({ title: f.name, note: 'The frame itself' }))

/** The site tab's scroll (pixels) over time: down to the best sellers and back. */
export const HERO_SCROLL: Key[] = [
  { at: 0, value: [0] },
  { at: 27.8, value: [0] },
  { at: 29.2, value: [420] },
  { at: 30, value: [420] },
  { at: 30.8, value: [0] }
]

/**
 * The board's view: the whole row of pages fitted in, below the board's top pills (the
 * world's corner, then its zoom).
 */
const BOARD_VIEW: Key[] = [{ at: 0, value: [14, 76, 0.106] }]

/** The board's view at `t`: where the world's corner sits, and its zoom. */
export function heroBoardAt(t: number): { x: number; y: number; z: number } {
  const [x, y, z] = valueAt(BOARD_VIEW, t)
  return { x, y, z }
}

/** The row of pages on the board, in the board world's pixels (for the camera's close look). */
export const HERO_ROW = { width: 4200 + 1280, height: 1560, labelAbove: 60 }

/** When the camera looks close at the row of pages, from and to. */
export const HERO_BOARD_LOOKS: [number, number][] = [
  [14, 16.4],
  [32.9, 34.4]
]

export type HeroTab = 'artifacts' | 'site' | 'phone' | 'motion'

/** The tabs opened by `t`, in the order the story opens them. */
export function heroTabsAt(t: number): HeroTab[] {
  const open: HeroTab[] = []
  if (t >= HERO.design.opened) open.push('artifacts')
  if (t >= HERO.website.opened) open.push('site')
  if (t >= HERO.mobile.opened) open.push('phone')
  if (t >= HERO.video.opened) open.push('motion')
  return open
}

/** The tab showing at `t` (the person goes back to Design between the site and the app). */
export function heroTabAt(t: number): HeroTab | null {
  if (t >= HERO.video.opened) return 'motion'
  if (t >= HERO.mobile.opened) return 'phone'
  if (t >= HERO.mobile.designTab) return 'artifacts'
  if (t >= HERO.website.opened) return 'site'
  if (t >= HERO.design.opened) return 'artifacts'
  return null
}

/** The Build this dialog at `t`: open or not, and what the frames become (the choice made). */
export function heroBuildAt(t: number): { open: boolean; as: 'site' | 'app' } {
  const w = HERO.website
  const m = HERO.mobile
  if (t >= w.buildOpen && t < w.started) return { open: true, as: 'site' }
  if (t >= m.buildOpen && t < m.started) return { open: true, as: t >= m.pickAs ? 'app' : 'site' }
  return { open: false, as: 'site' }
}

/** The mobile app's screen at `t`: the shop's list, a pair, or that pair in the bag. */
export function heroPhoneAt(t: number): 'shop' | 'product' | 'added' {
  if (t >= HERO.mobile.added) return 'added'
  if (t >= HERO.mobile.product) return 'product'
  return 'shop'
}

/** Seconds into the promo ad at `t`: from when it starts, holding its last moment. */
export function heroFilmAt(t: number, filmLength: number): number {
  return Math.min(filmLength - 0.05, Math.max(0, t - HERO.video.plays))
}

export const HERO_SCRIPT: SceneScript = {
  length: HERO.length,
  pace: 1,
  holdEnd: true,
  camera: [
    { at: 0, to: null, zoom: 1 },
    { at: 0.8, to: null, zoom: 1 },
    { at: 1.6, to: 'home-prompt', zoom: 1.6 },
    { at: 6.5, to: 'home-prompt', zoom: 1.6 },
    { at: 7, to: null, zoom: 1 },
    { at: 11, to: null, zoom: 1 },
    { at: 11.5, to: 'design-card', zoom: 1.6 },
    { at: 12.4, to: 'design-card', zoom: 1.6 },
    { at: 12.8, to: null, zoom: 1 },
    { at: 13.3, to: null, zoom: 1 },
    // A close look at the whole row of pages, then back out before Build this.
    { at: 14, to: 'board-row', zoom: 1.9 },
    { at: 16.4, to: 'board-row', zoom: 1.9 },
    { at: 17, to: null, zoom: 1 },
    { at: 17.8, to: null, zoom: 1 },
    { at: 18.4, to: 'build-dialog', zoom: 1.1 },
    { at: 20.8, to: 'build-dialog', zoom: 1.1 },
    { at: 21.3, to: null, zoom: 1 },
    { at: 25.3, to: null, zoom: 1 },
    { at: 25.8, to: 'page-card', zoom: 1.6 },
    { at: 26.7, to: 'page-card', zoom: 1.6 },
    { at: 27.1, to: null, zoom: 1 },
    { at: 27.6, to: 'preview', zoom: 1.2 },
    { at: 30.8, to: 'preview', zoom: 1.2 },
    { at: 31.3, to: null, zoom: 1 },
    { at: 32.2, to: null, zoom: 1 },
    // The same pages again, before they're built as the app.
    { at: 32.9, to: 'board-row', zoom: 1.9 },
    { at: 34.4, to: 'board-row', zoom: 1.9 },
    { at: 35, to: null, zoom: 1 },
    { at: 35.6, to: 'build-dialog', zoom: 1.1 },
    { at: 38, to: 'build-dialog', zoom: 1.1 },
    { at: 38.5, to: null, zoom: 1 },
    { at: 42.5, to: null, zoom: 1 },
    { at: 43, to: 'app-card', zoom: 1.6 },
    { at: 43.9, to: 'app-card', zoom: 1.6 },
    { at: 44.3, to: null, zoom: 1 },
    { at: 44.8, to: 'phone-page', zoom: 1.2 },
    { at: 45.4, to: 'phone-page', zoom: 1.2 },
    { at: 46, to: 'phone-mock', zoom: 1.4 },
    { at: 49.8, to: 'phone-mock', zoom: 1.4 },
    { at: 50.3, to: null, zoom: 1 },
    { at: 50.7, to: null, zoom: 1 },
    { at: 51.4, to: 'composer', zoom: 1.6 },
    { at: 55.2, to: 'composer', zoom: 1.6 },
    { at: 55.7, to: null, zoom: 1 },
    { at: 59.7, to: null, zoom: 1 },
    { at: 60.2, to: 'video-card', zoom: 1.6 },
    { at: 61.1, to: 'video-card', zoom: 1.6 },
    { at: 61.5, to: null, zoom: 1 },
    { at: 62.1, to: 'motion-player', zoom: 1.35 },
    { at: 68.2, to: 'motion-player', zoom: 1.35 },
    { at: 69, to: null, zoom: 1 }
  ],
  cursor: [
    { at: 0, to: { x: 900, y: 560 } },
    { at: 0.8, to: { x: 900, y: 560 } },
    { at: 1.6, to: 'home-prompt' },
    { at: 6.1, to: 'home-prompt' },
    { at: 6.4, to: 'home-send' },
    { at: 7.1, to: { x: 600, y: 420 } },
    { at: 11, to: { x: 600, y: 420 } },
    { at: 11.7, to: 'design-card' },
    { at: 12.5, to: 'design-card' },
    { at: 13.6, to: 'frame-home' },
    { at: 17.1, to: 'frame-home' },
    { at: 17.8, to: 'build-this' },
    { at: 18.3, to: 'build-this' },
    { at: 19, to: 'build-as' },
    { at: 19.5, to: 'build-as' },
    { at: 20.4, to: 'start-building' },
    { at: 20.9, to: 'start-building' },
    { at: 21.6, to: { x: 600, y: 420 } },
    { at: 25.3, to: { x: 600, y: 420 } },
    { at: 26, to: 'page-card' },
    { at: 26.8, to: 'page-card' },
    { at: 27.8, to: { x: 900, y: 420 } },
    { at: 31.1, to: 'tab-artifacts' },
    { at: 31.9, to: 'tab-artifacts' },
    { at: 32.6, to: 'frame-shop' },
    { at: 34.6, to: 'frame-shop' },
    { at: 35.1, to: 'build-this' },
    { at: 35.5, to: 'build-this' },
    { at: 36.3, to: 'build-as' },
    { at: 36.8, to: 'build-as' },
    { at: 37.6, to: 'start-building' },
    { at: 38.1, to: 'start-building' },
    { at: 38.8, to: { x: 600, y: 420 } },
    { at: 42.5, to: { x: 600, y: 420 } },
    { at: 43.2, to: 'app-card' },
    { at: 44, to: 'app-card' },
    { at: 45.1, to: { x: 900, y: 420 } },
    { at: 46.4, to: 'phone-product' },
    { at: 47.1, to: 'phone-product' },
    { at: 48.2, to: 'phone-add' },
    { at: 48.9, to: 'phone-add' },
    { at: 50.7, to: { x: 900, y: 420 } },
    { at: 51.4, to: 'composer' },
    { at: 54.8, to: 'composer' },
    { at: 55.1, to: 'send' },
    { at: 55.8, to: { x: 600, y: 420 } },
    { at: 59.7, to: { x: 600, y: 420 } },
    { at: 60.4, to: 'video-card' },
    { at: 61.2, to: 'video-card' },
    { at: 62.3, to: { x: 1180, y: 300 } },
    { at: 68.2, to: { x: 1180, y: 300 } },
    { at: 69.4, to: { x: 1240, y: 470 } }
  ],
  clicks: [
    1.6, 6.5, 12.4, 17, 18.2, 19.3, 20.8, 26.7, 31.8, 35.4, 36.6, 38, 43.9, 47, 48.8, 51.4, 55.2,
    61.1
  ],
  chapters: [
    { at: 0, label: 'Design' },
    { at: 17, label: 'Website' },
    { at: 31.8, label: 'Mobile app' },
    { at: 50.7, label: 'Launch video' }
  ],
  // From when the camera has eased out after each request until its reply's card shows.
  streaming: [
    [7, 11],
    [21.3, 25.3],
    [38.5, 42.5],
    [55.7, 59.7]
  ]
}
