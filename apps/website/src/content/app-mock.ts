/**
 * What the Forge window on the homepage shows: Ama's bakery, three chats, the AI plans in
 * the model picker, and the hero options on the Design board. **Bold** marks a highlight.
 */

export type MockTab = 'preview' | 'design'

export type MockItem =
  | { kind: 'me' | 'ai' | 'live'; text: string }
  | { kind: 'todo'; list: string[]; done: number }
  | { kind: 'card'; title: string; sub: string; tab: MockTab }
  | { kind: 'acts' }

export type MockChat = { title: string; tab: MockTab; age?: string; items: MockItem[] }

export const MOCK_CHATS: MockChat[] = [
  {
    title: 'Hero options',
    tab: 'design',
    items: [
      { kind: 'me', text: 'Sketch a few hero options for the homepage. Keep it warm, it’s a bakery.' },
      {
        kind: 'todo',
        list: ['Read the current homepage', 'Sketch three heroes', 'Put them side by side'],
        done: 3
      },
      {
        kind: 'ai',
        text: 'I sketched **three heroes** on the Design board: warm, a big photo, and one that opens on the menu. Your site hasn’t changed.'
      },
      { kind: 'card', title: 'Hero options', sub: '3 frames', tab: 'design' },
      { kind: 'acts' }
    ]
  },
  {
    title: 'Menu with prices',
    tab: 'preview',
    age: '2h',
    items: [
      { kind: 'me', text: 'Add today’s menu with prices under the hero.' },
      { kind: 'todo', list: ['Add the menu list', 'Prices in cedis', 'Check it on a phone'], done: 3 },
      { kind: 'ai', text: 'The homepage now lists **today’s menu** with prices, under the hero.' },
      { kind: 'card', title: 'Home', sub: 'localhost:5173/', tab: 'preview' },
      { kind: 'acts' }
    ]
  },
  {
    title: 'Opening hours and map',
    tab: 'preview',
    age: '1d',
    items: [
      { kind: 'me', text: 'Show our opening hours and a map to the shop in Osu.' },
      {
        kind: 'ai',
        text: 'Added a **Visit** section: open 6am to 2pm, closed Sundays, with a map to Oxford Street.'
      },
      { kind: 'card', title: 'Visit', sub: 'localhost:5173/#visit', tab: 'preview' },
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
  { name: 'DeepSeek', tile: '/ai/deepseek-tile.svg', account: 'Add a key to use it', signedIn: false, models: [] }
]

export const MOCK_EFFORTS = ['Low', 'Medium', 'High'] as const
export type MockEffort = (typeof MOCK_EFFORTS)[number]

export const MOCK_PERMISSIONS = [
  { name: 'Always ask', note: 'Asks before commands, installs and web pages. Safest.', icon: 'shield' },
  { name: 'Auto', note: 'Allows routine actions; only asks about risky ones.', icon: 'shield-check' },
  { name: 'Skip all permissions', note: 'Never asks. Only if you know what you’re doing.', icon: 'warning' }
] as const

export const MOCK_MENU = [
  { name: 'Sourdough loaf', price: 'GH₵ 45' },
  { name: 'Sugar bread', price: 'GH₵ 20' },
  { name: 'Meat pie', price: 'GH₵ 15' },
  { name: 'Coconut bread', price: 'GH₵ 25' }
]

export const MOCK_FRAMES = [
  { name: 'Hero · Warm', kind: 'warm' },
  { name: 'Hero · Big photo', kind: 'photo' },
  { name: 'Hero · Menu first', kind: 'menu' }
] as const
export type MockFrame = (typeof MOCK_FRAMES)[number]
