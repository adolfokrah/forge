/**
 * What the Forge window on the homepage shows: the Strada sneaker shop (the same shop as the
 * desktop app's tour), its three chats, the AI plans in the model picker, and the shop's
 * pages on the Design board. **Bold** marks a highlight in a reply.
 */

export type MockTab = 'design' | 'preview'
export type StradaPageId = 'home' | 'shop' | 'product' | 'bag'

export type MockItem =
  | { kind: 'me' | 'ai' | 'live'; text: string }
  | { kind: 'steps'; list: string[] }
  | { kind: 'todo'; list: string[]; done: number }
  | { kind: 'card'; title: string; sub: string; tab: MockTab }
  | { kind: 'acts' }

export type MockChat = { title: string; tab: MockTab; age?: string; items: MockItem[] }

export const MOCK_CHATS: MockChat[] = [
  {
    title: 'Sketch the whole Strada website',
    tab: 'design',
    items: [
      { kind: 'me', text: 'Sketch the whole Strada website: home, shop, product page and bag' },
      { kind: 'steps', list: ['Sketching “Home”', 'Sketching “Shop”', 'Sketching “Product”', 'Sketching “Bag”'] },
      { kind: 'ai', text: 'The whole Strada site is on the board: **home, shop, product page and bag**.' },
      { kind: 'card', title: 'Home', sub: 'Design', tab: 'design' },
      { kind: 'acts' }
    ]
  },
  {
    title: 'Build the Strada shop',
    tab: 'preview',
    age: '2h',
    items: [
      { kind: 'me', text: 'Build these as the website’s pages: Home, Shop, Product, Bag.' },
      {
        kind: 'todo',
        list: ['Home page', 'Shop and product pages', 'Bag and checkout', 'Check it in the browser'],
        done: 4
      },
      { kind: 'ai', text: 'Your Strada shop is live in the preview, built from those pages. Try adding a pair to the bag.' },
      { kind: 'card', title: 'Home', sub: '/', tab: 'preview' },
      { kind: 'acts' }
    ]
  },
  {
    title: 'Free returns line',
    tab: 'preview',
    age: '1d',
    items: [
      { kind: 'me', text: 'Tell people returns are free, right under the hero.' },
      { kind: 'ai', text: 'Added **Free returns within 30 days** under the hero.' },
      { kind: 'card', title: 'Home', sub: '/', tab: 'preview' },
      { kind: 'acts' }
    ]
  }
]

export type MockPlan = {
  name: string
  tile: string
  account: string
  signedIn: boolean
  models: { name: string; note: string; tag?: string }[]
}

export const MOCK_PLANS: MockPlan[] = [
  {
    name: 'Claude',
    tile: '/ai/claude-code-tile.svg',
    account: 'Claude Pro · signed in',
    signedIn: true,
    models: [
      { name: 'Opus 5.5', note: 'Best for building whole sites and tricky fixes', tag: 'Recommended' },
      { name: 'Sonnet 5.5', note: 'Fast and capable, good for everyday changes' },
      { name: 'Haiku 5.5', note: 'Quickest, for small text and style edits' }
    ]
  },
  {
    name: 'ChatGPT',
    tile: '/ai/chatgpt-tile.svg',
    account: 'ChatGPT Plus · signed in',
    signedIn: true,
    models: [
      { name: 'GPT-5.5', note: 'Strong all-rounder for building and fixing', tag: 'Recommended' },
      { name: 'GPT-5.5 mini', note: 'Faster, for smaller changes' }
    ]
  },
  {
    name: 'Gemini',
    tile: '/ai/gemini-tile.svg',
    account: 'Google · signed in',
    signedIn: true,
    models: [
      { name: 'Gemini 3 Pro', note: 'Good with long pages and big projects', tag: 'Recommended' },
      { name: 'Gemini 3 Flash', note: 'Quick edits and questions' }
    ]
  },
  {
    name: 'DeepSeek',
    tile: '/ai/deepseek-tile.svg',
    account: 'DeepSeek · signed in',
    signedIn: true,
    models: [
      { name: 'DeepSeek V4 Pro', note: 'Deep thinking for big builds', tag: 'Recommended' },
      { name: 'DeepSeek Flash', note: 'Fast and low cost, for quick edits' }
    ]
  },
  {
    name: 'OpenCode',
    tile: '/ai/opencode-tile.svg',
    account: 'Free models',
    signedIn: true,
    models: [
      { name: 'Big Pickle', note: 'Free, good for most changes', tag: 'Free' },
      { name: 'Grok Code Fast', note: 'Free and quick' }
    ]
  }
]

/** The sidebar's AI accounts: each signed-in AI and how much of its plan is used this week. */
export const MOCK_ACCOUNTS = [
  { name: 'Claude', tile: '/ai/claude-code-tile.svg', plan: 'Claude Pro', used: 71 },
  { name: 'ChatGPT', tile: '/ai/chatgpt-tile.svg', plan: 'ChatGPT Plus', used: 50 },
  { name: 'Gemini', tile: '/ai/gemini-tile.svg', plan: 'Google AI Pro', used: 24 },
  { name: 'DeepSeek', tile: '/ai/deepseek-tile.svg', plan: 'Pay as you go', used: null },
  { name: 'OpenCode', tile: '/ai/opencode-tile.svg', plan: 'Free models', used: null }
]

export const MOCK_EFFORTS = ['Low', 'Medium', 'High'] as const
export type MockEffort = (typeof MOCK_EFFORTS)[number]

export const MOCK_PERMISSIONS = [
  { name: 'Always ask', note: 'Asks before commands, installs and web pages. Safest.' },
  { name: 'Auto', note: 'Allows routine actions; only asks about risky ones.' },
  { name: 'Skip all permissions', note: 'Never asks. Only if you know what you’re doing.' }
] as const

/** A pair in the Strada shop: its photo (in public/app-mock/) and copy. */
export type StradaProduct = { photo: string; name: string; sub: string; price: string }

export const STRADA_PRODUCTS: StradaProduct[] = [
  { photo: 'model-grey.jpg', name: 'Strada Court – Everyday', sub: '3 colours', price: '€149' },
  { photo: 'model-stool.jpg', name: 'Strada 02 – Road', sub: '4 colours', price: '€179' },
  { photo: 'model-orange.jpg', name: 'Strada Low – Canvas', sub: '2 colours', price: '€99' },
  { photo: 'pair-red.jpg', name: 'Strada Pace – Light', sub: '3 colours', price: '€169' }
]

export const STRADA_MORE: StradaProduct[] = [
  { photo: 'pair-dark.jpg', name: 'Strada Night – Trail', sub: '2 colours', price: '€189' },
  { photo: 'pair-stripes.jpg', name: 'Strada Stripe – Retro', sub: '3 colours', price: '€119' },
  { photo: 'model-white.jpg', name: 'Strada High – Leather', sub: '2 colours', price: '€129' },
  { photo: 'run-sunset.jpg', name: 'Strada 02 – Night run', sub: '1 colour', price: '€179' }
]

export const STRADA_DETAILS: [string, string][] = [
  ['Cushioning', 'Responsive foam that gives back on every stride.'],
  ['Upper', 'Engineered knit that breathes and holds the foot.'],
  ['Outsole', 'Rubber that grips wet streets and lasts the miles.'],
  ['Delivery', 'Free next-day delivery and 30-day returns.']
]

/** A photo's CSS background value. */
export const stradaPhoto = (photo: string): string => `url("/app-mock/${photo}")`

/** What a frame on the board shows: a shop page, Strada's site style, or a component sheet. */
export type BoardFrameBody = StradaPageId | 'style' | `cmp-${'button' | 'card' | 'header' | 'promo' | 'sizes'}`

/** How the app draws a frame: pages plain, Site style in purple, component sheets dashed purple. */
export type BoardFrameKind = 'page' | 'style' | 'component'

export type BoardFrameData = {
  body: BoardFrameBody
  name: string
  kind: BoardFrameKind
  x: number
  y: number
  w: number
  h: number
}

export type BoardPageId = 'home' | 'site-style' | 'components'

/**
 * The board's pages, like the app's page picker: the person's own (Homepage, with the shop's
 * pages) and Forge's (Site style, Components). Frames are in board pixels; pages are drawn
 * 1280 wide, and `h` is how much of each shows. `zoom` and `pan` are where the view starts.
 */
export const BOARD_PAGES: {
  id: BoardPageId
  name: string
  forge: boolean
  zoom: number
  pan: { x: number; y: number }
  frames: BoardFrameData[]
}[] = [
  {
    id: 'home',
    name: 'Homepage',
    forge: false,
    zoom: 0.19,
    pan: { x: 34, y: 92 },
    frames: [
      { body: 'home', name: 'Home', kind: 'page', x: 0, y: 0, w: 1280, h: 1380 },
      { body: 'shop', name: 'Shop', kind: 'page', x: 1440, y: 0, w: 1280, h: 1270 },
      { body: 'product', name: 'Product', kind: 'page', x: 0, y: 1640, w: 1280, h: 980 },
      { body: 'bag', name: 'Bag', kind: 'page', x: 1440, y: 1640, w: 1280, h: 600 }
    ]
  },
  {
    id: 'site-style',
    name: 'Site style',
    forge: true,
    zoom: 0.36,
    pan: { x: 60, y: 96 },
    frames: [{ body: 'style', name: 'Site style', kind: 'style', x: 0, y: 0, w: 1280, h: 1240 }]
  },
  {
    id: 'components',
    name: 'Components',
    forge: true,
    zoom: 0.24,
    pan: { x: 40, y: 96 },
    frames: [
      { body: 'cmp-button', name: 'Button', kind: 'component', x: 0, y: 0, w: 1040, h: 220 },
      { body: 'cmp-header', name: 'Header', kind: 'component', x: 1200, y: 0, w: 1040, h: 220 },
      { body: 'cmp-card', name: 'Product card', kind: 'component', x: 0, y: 380, w: 1040, h: 620 },
      { body: 'cmp-promo', name: 'Promo card', kind: 'component', x: 1200, y: 380, w: 1040, h: 270 },
      { body: 'cmp-sizes', name: 'Size picker', kind: 'component', x: 1200, y: 810, w: 1040, h: 250 }
    ]
  }
]

/** How wide the shop's pages are drawn. */
export const FRAME_W = 1280
