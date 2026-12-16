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
    selected: 14.6,
    buildOpen: 15.8,
    pickAs: 16.9,
    started: 18.4,
    ask: `Build these as the website’s pages: ${PAGES}.`,
    todos: [
      { at: 18.7, text: 'Home page' },
      { at: 19.6, text: 'Shop and product pages' },
      { at: 20.5, text: 'Bag and checkout' },
      { at: 21.4, text: 'Check it in the browser' }
    ],
    done: 22.4,
    reply: 22.6,
    card: 22.9,
    opened: 24.3
  },
  /** Act 3: the same pages built as the mobile app. */
  mobile: {
    /** Back to the Design tab, then Build this, Mobile app, Start building. */
    designTab: 29.4,
    buildOpen: 30.6,
    pickAs: 31.8,
    started: 33.2,
    ask: `Build these as screens of the mobile app: ${PAGES}.`,
    todos: [
      { at: 33.5, text: 'Set up the app' },
      { at: 34.4, text: 'Shop and product screens' },
      { at: 35.3, text: 'Bag' },
      { at: 36.2, text: 'Check that it runs' }
    ],
    done: 37.2,
    reply: 37.4,
    card: 37.7,
    opened: 39.1,
    /** The code is scanned; a pair is opened, then added to the bag. */
    scanned: 40.6,
    product: 42.2,
    added: 44
  },
  /** Act 4: the promo ad in Motion. */
  video: {
    prompt: 'Make a 15-second promo ad for the Strada 02 drop',
    typing: [46.7, 50],
    sent: 50.4,
    todos: [
      { at: 50.7, text: 'Write the ad' },
      { at: 51.6, text: 'Pick the shots' },
      { at: 52.5, text: 'Cut to the beat' },
      { at: 53.4, text: 'Render a preview' }
    ],
    done: 54.4,
    reply: 54.6,
    card: 54.9,
    opened: 56.3,
    /** The ad starts playing in Motion. */
    plays: 56.6
  },
  replies: {
    sketched: 'The whole Strada site is on the board: home, shop, product page and bag.',
    built: 'Your Strada shop is live in the preview, built from those pages.',
    app: 'Your Strada app is ready, from the same pages. Scan the code to open it on your phone.',
    video: 'Your Strada 02 promo is ready: 15 seconds, with music.'
  },
  /** The video's whole length; it holds its last full shot for the end. */
  length: 70
} as const

/** The board's pages and where they sit (the frame's own pixels, 1280 wide), two by two. */
export const HERO_FRAMES = [
  { id: 'home', name: 'Home', x: 0, y: 0 },
  { id: 'shop', name: 'Shop', x: 1400, y: 0 },
  { id: 'product', name: 'Product', x: 0, y: 850 },
  { id: 'bag', name: 'Bag', x: 1400, y: 850 }
] as const
export const HERO_FRAME_H = 700

/** What the AI gets in Build this: every page. */
export const HERO_BUILD_ROWS = HERO_FRAMES.map((f) => ({ title: f.name, note: 'The frame itself' }))

/** The site tab's scroll (pixels) over time: down to the best sellers and back. */
export const HERO_SCROLL: Key[] = [
  { at: 0, value: [0] },
  { at: 25.4, value: [0] },
  { at: 26.8, value: [420] },
  { at: 27.6, value: [420] },
  { at: 28.4, value: [0] }
]

/** The board's view over time: the four pages, a little closer once they're all selected. */
const BOARD_VIEW: Key[] = [
  { at: 0, value: [30, 64, 0.2] },
  { at: HERO.website.selected - 0.4, value: [30, 64, 0.2] },
  { at: HERO.website.selected + 0.4, value: [26, 56, 0.21] }
]

/** The board's view at `t`: where the world's corner sits, and its zoom. */
export function heroBoardAt(t: number): { x: number; y: number; z: number } {
  const [x, y, z] = valueAt(BOARD_VIEW, t)
  return { x, y, z }
}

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
    { at: 13.3, to: 'art-board', zoom: 1.15 },
    { at: 15.4, to: 'art-board', zoom: 1.15 },
    { at: 16, to: 'build-dialog', zoom: 1.1 },
    { at: 18.4, to: 'build-dialog', zoom: 1.1 },
    { at: 18.9, to: null, zoom: 1 },
    { at: 22.9, to: null, zoom: 1 },
    { at: 23.4, to: 'page-card', zoom: 1.6 },
    { at: 24.3, to: 'page-card', zoom: 1.6 },
    { at: 24.7, to: null, zoom: 1 },
    { at: 25.2, to: 'preview', zoom: 1.2 },
    { at: 28.4, to: 'preview', zoom: 1.2 },
    { at: 28.9, to: null, zoom: 1 },
    { at: 30.2, to: null, zoom: 1 },
    { at: 30.8, to: 'build-dialog', zoom: 1.1 },
    { at: 33.2, to: 'build-dialog', zoom: 1.1 },
    { at: 33.7, to: null, zoom: 1 },
    { at: 37.7, to: null, zoom: 1 },
    { at: 38.2, to: 'app-card', zoom: 1.6 },
    { at: 39.1, to: 'app-card', zoom: 1.6 },
    { at: 39.5, to: null, zoom: 1 },
    { at: 40, to: 'phone-page', zoom: 1.2 },
    { at: 40.6, to: 'phone-page', zoom: 1.2 },
    { at: 41.2, to: 'phone-mock', zoom: 1.4 },
    { at: 45, to: 'phone-mock', zoom: 1.4 },
    { at: 45.5, to: null, zoom: 1 },
    { at: 45.9, to: null, zoom: 1 },
    { at: 46.6, to: 'composer', zoom: 1.6 },
    { at: 50.4, to: 'composer', zoom: 1.6 },
    { at: 50.9, to: null, zoom: 1 },
    { at: 54.9, to: null, zoom: 1 },
    { at: 55.4, to: 'video-card', zoom: 1.6 },
    { at: 56.3, to: 'video-card', zoom: 1.6 },
    { at: 56.7, to: null, zoom: 1 },
    { at: 57.3, to: 'motion-player', zoom: 1.35 },
    { at: 63.4, to: 'motion-player', zoom: 1.35 },
    { at: 64.2, to: null, zoom: 1 }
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
    { at: 14.7, to: 'frame-home' },
    { at: 15.4, to: 'build-this' },
    { at: 15.9, to: 'build-this' },
    { at: 16.6, to: 'build-as' },
    { at: 17.1, to: 'build-as' },
    { at: 18, to: 'start-building' },
    { at: 18.5, to: 'start-building' },
    { at: 19.2, to: { x: 600, y: 420 } },
    { at: 22.9, to: { x: 600, y: 420 } },
    { at: 23.6, to: 'page-card' },
    { at: 24.4, to: 'page-card' },
    { at: 25.4, to: { x: 900, y: 420 } },
    { at: 28.7, to: 'tab-artifacts' },
    { at: 29.5, to: 'tab-artifacts' },
    { at: 30.2, to: 'build-this' },
    { at: 30.7, to: 'build-this' },
    { at: 31.5, to: 'build-as' },
    { at: 32, to: 'build-as' },
    { at: 32.8, to: 'start-building' },
    { at: 33.3, to: 'start-building' },
    { at: 34, to: { x: 600, y: 420 } },
    { at: 37.7, to: { x: 600, y: 420 } },
    { at: 38.4, to: 'app-card' },
    { at: 39.2, to: 'app-card' },
    { at: 40.3, to: { x: 900, y: 420 } },
    { at: 41.6, to: 'phone-product' },
    { at: 42.3, to: 'phone-product' },
    { at: 43.4, to: 'phone-add' },
    { at: 44.1, to: 'phone-add' },
    { at: 45.9, to: { x: 900, y: 420 } },
    { at: 46.6, to: 'composer' },
    { at: 50, to: 'composer' },
    { at: 50.3, to: 'send' },
    { at: 51, to: { x: 600, y: 420 } },
    { at: 54.9, to: { x: 600, y: 420 } },
    { at: 55.6, to: 'video-card' },
    { at: 56.4, to: 'video-card' },
    { at: 57.5, to: { x: 1180, y: 300 } },
    { at: 63.4, to: { x: 1180, y: 300 } },
    { at: 64.6, to: { x: 1240, y: 470 } }
  ],
  clicks: [
    1.6, 6.5, 12.4, 14.6, 15.8, 16.9, 18.4, 24.3, 29.4, 30.6, 31.8, 33.2, 39.1, 42.2, 44, 46.6,
    50.4, 56.3
  ],
  chapters: [
    { at: 0, label: 'Design' },
    { at: 14.6, label: 'Website' },
    { at: 29.4, label: 'Mobile app' },
    { at: 45.9, label: 'Launch video' }
  ],
  // From when the camera has eased out after each request until its reply's card shows.
  streaming: [
    [7, 11],
    [18.9, 22.9],
    [33.7, 37.7],
    [50.9, 54.9]
  ]
}
