/**
 * What the Forge window on the homepage shows: the Strada sneaker shop (the same shop as the
 * desktop app's tour), its chats, the AI plans in the model picker, and the shop's
 * pages on the Design board. **Bold** marks a highlight in a reply.
 */

export type MockTab = 'design' | 'preview'
export type StradaPageId = 'home' | 'shop' | 'product' | 'bag'

export type MockItem =
  | { kind: 'me' | 'ai' | 'live'; text: string }
  | { kind: 'steps'; list: string[] }
  | { kind: 'todo'; list: string[]; done: number }
  | { kind: 'card'; title: string; sub: string; tab: MockTab; page?: StradaPageId }
  | { kind: 'acts' }
  /** A finished reply's work, folded under "Worked for 48s" like the app's; clicking opens it. */
  | { kind: 'worked'; time: string; items: MockItem[] }

/** A chat in the sidebar. Each keeps its own AI plan and model, like the app's chats. */
export type MockChat = {
  title: string
  tab: MockTab
  age?: string
  plan: string
  model: string
  items: MockItem[]
}

export const MOCK_CHATS: MockChat[] = [
  {
    title: 'Sketch the whole Strada website',
    tab: 'design',
    plan: 'Claude',
    model: 'Opus 5.5',
    items: [
      { kind: 'me', text: 'Sketch the whole Strada website: home, shop, product page and bag' },
      {
        kind: 'worked',
        time: '48s',
        items: [{ kind: 'steps', list: ['Sketching “Home”', 'Sketching “Shop”', 'Sketching “Product”', 'Sketching “Bag”'] }]
      },
      { kind: 'ai', text: 'The whole Strada site is on the board: **home, shop, product page and bag**.' },
      { kind: 'card', title: 'Home', sub: 'Design', tab: 'design' },
      { kind: 'acts' }
    ]
  },
  {
    title: 'Build the Strada home page',
    tab: 'preview',
    age: '2h',
    plan: 'Grok',
    model: 'Grok 4.7',
    items: [
      {
        kind: 'me',
        text: 'Build the home page for Strada, my running and sneaker brand: a big running photo with a headline, the summer drop, and a free returns line.'
      },
      { kind: 'worked', time: '48s', items: [{ kind: 'steps', list: ['Read the project', 'Wrote Home.astro'] }] },
      {
        kind: 'ai',
        text: 'The home page is up. I added a **full-width running photo** with the headline and a Shop now button, the summer drop card, and the free returns line.'
      },
      { kind: 'ai', text: 'The delivery note and bag count sit in the header, so they stay in view while people scroll.' },
      { kind: 'me', text: 'Add the best sellers under the photo: four pairs, each with its price and an Add to bag button.' },
      {
        kind: 'worked',
        time: '36s',
        items: [{ kind: 'steps', list: ['Read Home.astro', 'Added the best sellers row', 'Connected Add to bag to the bag count'] }]
      },
      {
        kind: 'ai',
        text: 'The **best sellers** row is in: Strada Court, Strada 02, Strada Low and Strada Pace, each with its price. Add to bag raises the count in the header.'
      },
      { kind: 'me', text: 'Make the free returns line yellow, so people notice it.' },
      { kind: 'worked', time: '12s', items: [{ kind: 'steps', list: ['Edited Home.astro'] }] },
      { kind: 'ai', text: 'Done. The **free returns line** is now yellow, full width, right under the photo.' },
      { kind: 'me', text: 'Add a short story section about how every pair is tested for 600 km.' },
      {
        kind: 'worked',
        time: '41s',
        items: [{ kind: 'steps', list: ['Read the project', 'Added the Our story section', 'Added the three facts'] }]
      },
      {
        kind: 'ai',
        text: 'Added **Our story**: a photo, two lines about the 600 km club runs in Lisbon, and three facts (212 g, 600 km, 30 days).'
      },
      { kind: 'card', title: 'Strada home', sub: 'Preview · just now', tab: 'preview', page: 'home' },
      { kind: 'live', text: 'Checking it on a phone…' }
    ]
  },
  {
    title: 'Build the Strada shop',
    tab: 'preview',
    age: '4h',
    plan: 'Grok',
    model: 'Grok 4.7',
    items: [
      { kind: 'me', text: 'Build these as the website’s pages: Home, Shop, Product, Bag.' },
      {
        kind: 'worked',
        time: '2m 05s',
        items: [
          {
            kind: 'todo',
            list: ['Home page', 'Shop and product pages', 'Bag and checkout', 'Check it in the browser'],
            done: 4
          }
        ]
      },
      { kind: 'ai', text: 'Your Strada shop is live in the preview, built from those pages. Try adding a pair to the bag.' },
      { kind: 'card', title: 'Shop', sub: '/shop', tab: 'preview', page: 'shop' },
      { kind: 'acts' }
    ]
  },
  {
    title: 'Free returns line',
    tab: 'preview',
    age: '1d',
    plan: 'Muse',
    model: 'Muse Spark 1.3',
    items: [
      { kind: 'me', text: 'Tell people returns are free, right under the hero.' },
      { kind: 'worked', time: '14s', items: [{ kind: 'steps', list: ['Read the project', 'Edited Home.astro'] }] },
      { kind: 'ai', text: 'Added **Free returns within 30 days** under the hero.' },
      { kind: 'card', title: 'Home', sub: '/', tab: 'preview' },
      { kind: 'acts' }
    ]
  },
  {
    title: 'Size guide page',
    tab: 'preview',
    age: '2d',
    plan: 'ChatGPT',
    model: 'GPT-5.5',
    items: [
      { kind: 'me', text: 'Add a size guide to the product page, with a table in EU and US sizes.' },
      { kind: 'worked', time: '31s', items: [{ kind: 'steps', list: ['Read the product page', 'Edited Product.astro', 'Added the size table'] }] },
      { kind: 'ai', text: 'Added a **Size guide** link under the sizes that opens a table with EU, US and foot length in cm.' },
      { kind: 'card', title: 'Product', sub: '/product', tab: 'preview', page: 'product' },
      { kind: 'acts' }
    ]
  },
  {
    title: 'Shop filters',
    tab: 'design',
    age: '3d',
    plan: 'Gemini',
    model: 'Gemini 3 Pro',
    items: [
      { kind: 'me', text: 'Sketch filters for the shop page: size, colour and price.' },
      { kind: 'worked', time: '22s', items: [{ kind: 'steps', list: ['Sketching “Shop · Filters”'] }] },
      { kind: 'ai', text: 'Sketched **filters** for the shop: size, colour and price, on a side panel that folds away on phones.' },
      { kind: 'card', title: 'Shop', sub: 'Design', tab: 'design', page: 'shop' },
      { kind: 'acts' }
    ]
  },
  {
    title: 'Fix the bag total',
    tab: 'preview',
    age: '5d',
    plan: 'Claude',
    model: 'Sonnet 5.5',
    items: [
      { kind: 'me', text: 'The bag total ignores the free-delivery threshold. Can you fix it?' },
      { kind: 'worked', time: '19s', items: [{ kind: 'steps', list: ['Read the bag page', 'Edited Bag.astro', 'Checked the total in the browser'] }] },
      { kind: 'ai', text: 'Fixed. Delivery now shows **Free** once the bag reaches €100, and the total updates with it.' },
      { kind: 'card', title: 'Bag', sub: '/bag', tab: 'preview', page: 'bag' },
      { kind: 'acts' }
    ]
  },
  {
    title: 'Translate to Portuguese',
    tab: 'preview',
    age: '1w',
    plan: 'DeepSeek',
    model: 'DeepSeek V4 Pro',
    items: [
      { kind: 'me', text: 'Add a Portuguese version of the shop, with a language switch in the header.' },
      { kind: 'worked', time: '1m 12s', items: [{ kind: 'steps', list: ['Read the project', 'Added the Portuguese pages', 'Edited the header'] }] },
      { kind: 'ai', text: 'Done. The header has a **PT / EN** switch, and every page now reads in Portuguese.' },
      { kind: 'card', title: 'Home', sub: '/pt', tab: 'preview' },
      { kind: 'acts' }
    ]
  },
  {
    title: 'Alt text for the photos',
    tab: 'preview',
    age: '2w',
    plan: 'OpenCode',
    model: 'Big Pickle',
    items: [
      { kind: 'me', text: 'Add short alt text to every photo on the product page.' },
      { kind: 'worked', time: '26s', items: [{ kind: 'steps', list: ['Read the product page', 'Edited Product.astro'] }] },
      { kind: 'ai', text: 'Added alt text to all **6 product photos**, like “Strada 02 in road blue, side view”.' },
      { kind: 'card', title: 'Product', sub: '/product', tab: 'preview', page: 'product' },
      { kind: 'acts' }
    ]
  }
]

/** The shop page a chat is about: the one its card opens, or the home page. */
export function chatPage(chat: MockChat): StradaPageId {
  for (const item of chat.items) if (item.kind === 'card' && item.tab === 'preview' && item.page) return item.page
  return 'home'
}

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
    name: 'Grok',
    tile: '/ai/grok-tile.svg',
    account: 'SuperGrok · signed in',
    signedIn: true,
    models: [
      { name: 'Grok 4.7', note: 'xAI’s latest, strong at building whole features', tag: 'Recommended' }
    ]
  },
  {
    name: 'Muse',
    tile: '/ai/muse-tile.svg',
    account: 'Meta · signed in',
    signedIn: true,
    models: [
      { name: 'Muse Spark 1.3', note: 'Meta’s newest, good for building and fixing', tag: 'Recommended' },
      { name: 'Muse Spark 1.2', note: 'Fast, for smaller edits' }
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

/** One usage figure in the AI accounts menu: a plan window with a bar, or a plain amount. */
export type MockUsageCell = { label: string; value: string; percent: number | null; resets?: string }

/** An AI signed in on this computer, as the app's AI accounts menu lists it (OpenCode first). */
export type MockAccount = {
  name: string
  short: string
  tile: string
  detail: string
  isDefault?: boolean
  /** Shown in the sidebar row's line ("Claude 72%"). */
  summary?: number
  usage: MockUsageCell[]
}

export const MOCK_ACCOUNTS: MockAccount[] = [
  { name: 'OpenCode', short: 'OpenCode', tile: '/ai/opencode-tile.svg', detail: 'OpenRouter · signed in', usage: [] },
  {
    name: 'Claude',
    short: 'Claude',
    tile: '/ai/claude-code-tile.svg',
    detail: 'Claude Pro · signed in',
    isDefault: true,
    summary: 72,
    usage: [
      { label: '5-hour limit', value: '24% used', percent: 24, resets: '6:00 PM' },
      { label: 'Weekly limit', value: '72% used', percent: 72, resets: 'Tue 8:00 AM' }
    ]
  },
  {
    name: 'ChatGPT (Codex)',
    short: 'GPT',
    tile: '/ai/chatgpt-tile.svg',
    detail: 'Signed in',
    summary: 50,
    usage: [{ label: 'Monthly limit', value: '50% used', percent: 50, resets: 'Wed 2:43 PM' }]
  },
  {
    name: 'DeepSeek',
    short: 'DeepSeek',
    tile: '/ai/deepseek-tile.svg',
    detail: 'Signed in',
    usage: [
      { label: 'Balance', value: '$3.98', percent: null },
      { label: 'Spent', value: '$6.02', percent: null }
    ]
  },
  {
    name: 'Gemini',
    short: 'Gemini',
    tile: '/ai/gemini-tile.svg',
    detail: 'Google AI Pro · signed in',
    usage: [{ label: 'Daily limit', value: '24% used', percent: 24 }]
  },
  { name: 'Grok Build', short: 'Grok', tile: '/ai/grok-tile.svg', detail: 'SuperGrok · signed in', usage: [] },
  { name: 'Muse Code', short: 'Muse', tile: '/ai/muse-tile.svg', detail: 'Meta · signed in', usage: [] }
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
  { photo: 'model-grey.webp', name: 'Strada Court – Everyday', sub: '3 colours', price: '€149' },
  { photo: 'model-stool.webp', name: 'Strada 02 – Road', sub: '4 colours', price: '€179' },
  { photo: 'model-orange.webp', name: 'Strada Low – Canvas', sub: '2 colours', price: '€99' },
  { photo: 'pair-red.webp', name: 'Strada Pace – Light', sub: '3 colours', price: '€169' }
]

export const STRADA_MORE: StradaProduct[] = [
  { photo: 'pair-dark.webp', name: 'Strada Night – Trail', sub: '2 colours', price: '€189' },
  { photo: 'pair-stripes.webp', name: 'Strada Stripe – Retro', sub: '3 colours', price: '€119' },
  { photo: 'model-white.webp', name: 'Strada High – Leather', sub: '2 colours', price: '€129' },
  { photo: 'run-sunset.webp', name: 'Strada 02 – Night run', sub: '1 colour', price: '€179' }
]

/** The home page's "Shop by activity" tiles. */
export const STRADA_TILES = [
  { name: 'Road running', count: '14 pairs', photo: 'run-sunset.webp' },
  { name: 'Everyday', count: '22 pairs', photo: 'model-white.webp' },
  { name: 'Trail', count: '8 pairs', photo: 'pair-dark.webp' }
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
export type BoardFrameBody = StradaPageId | 'style' | `cmp-${'button' | 'card' | 'header' | 'promo' | 'sizes' | 'footer' | 'news' | 'tile'}`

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
 * pages, each drawn 1280 wide with a 390-wide phone version beside it) and Forge's (Site style,
 * Components). Frames are in board pixels; `h` is each page's full height. `zoom` and `pan` are where the view starts.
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
    zoom: 0.2,
    pan: { x: 30, y: 92 },
    frames: [
      { body: 'home', name: 'Home', kind: 'page', x: 0, y: 0, w: 1280, h: 2878 },
      { body: 'home', name: 'Home · Phone', kind: 'page', x: 1400, y: 0, w: 390, h: 3468 },
      { body: 'shop', name: 'Shop', kind: 'page', x: 2030, y: 0, w: 1280, h: 1485 },
      { body: 'shop', name: 'Shop · Phone', kind: 'page', x: 3430, y: 0, w: 390, h: 1924 },
      { body: 'product', name: 'Product', kind: 'page', x: 0, y: 3860, w: 1280, h: 1256 },
      { body: 'product', name: 'Product · Phone', kind: 'page', x: 1400, y: 3860, w: 390, h: 1830 },
      { body: 'bag', name: 'Bag', kind: 'page', x: 2030, y: 3860, w: 1280, h: 814 },
      { body: 'bag', name: 'Bag · Phone', kind: 'page', x: 3430, y: 3860, w: 390, h: 1049 }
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
    zoom: 0.2,
    pan: { x: 40, y: 96 },
    frames: [
      { body: 'cmp-button', name: 'Button', kind: 'component', x: 0, y: 0, w: 1040, h: 221 },
      { body: 'cmp-header', name: 'Header', kind: 'component', x: 1200, y: 0, w: 1040, h: 234 },
      { body: 'cmp-card', name: 'Product card', kind: 'component', x: 0, y: 380, w: 1040, h: 600 },
      { body: 'cmp-promo', name: 'Promo card', kind: 'component', x: 1200, y: 380, w: 1040, h: 273 },
      { body: 'cmp-sizes', name: 'Size picker', kind: 'component', x: 1200, y: 810, w: 1040, h: 274 },
      { body: 'cmp-footer', name: 'Footer', kind: 'component', x: 0, y: 1140, w: 1040, h: 424 },
      { body: 'cmp-tile', name: 'Activity tile', kind: 'component', x: 1200, y: 1240, w: 1040, h: 512 },
      { body: 'cmp-news', name: 'Newsletter', kind: 'component', x: 0, y: 1720, w: 1040, h: 344 }
    ]
  }
]

/** How wide the shop's pages are drawn. */
export const FRAME_W = 1280
