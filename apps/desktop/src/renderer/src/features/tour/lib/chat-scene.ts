// AI chat clip: describe a site on Home, watch Forge build it, ask for a change, try it.
import type { BakeryState } from './bakery'
import type { SceneScript } from './timeline'

/** When things happen in the chat clip (seconds). */
export const CHAT = {
  prompt: 'A website for my bakery, Crumb & Co. Warm and elegant, with our menu and pickup orders.',
  typing: [1.6, 5.6],
  sent: 6.6,
  /** Forge's setup list: each line is done at these times. */
  setup: [7.2, 7.9, 8.8],
  /** The build's steps: when each starts (it's done when the next starts). */
  steps: [
    { at: 9.2, label: 'Planning the pages', added: 0 },
    { at: 10, label: 'Home page', added: 184 },
    { at: 10.8, label: 'Menu', added: 96 },
    { at: 11.6, label: 'Pickup order form', added: 72 },
    { at: 12.4, label: 'Checking it in the browser', added: 0 }
  ],
  stepsDone: 13.4,
  reply: 13.6,
  /** When each part of the site appears in the preview. */
  site: { nav: 9.6, hero: 10.2, perks: 10.9, menu: 11.6, order: 12.3 },
  change: 'Make the buttons rounder and add our opening hours',
  changeTyping: [17.6, 19.8],
  changeSent: 20.4,
  changeSteps: [
    { at: 20.8, label: 'Rounder buttons', added: 12 },
    { at: 21.6, label: 'Opening hours', added: 34 }
  ],
  changeDone: 22.6,
  changeReply: 22.8,
  ordered: 26.4,
  replies: {
    built:
      'Your bakery site is ready: a home page with your menu and pickup orders. Try ordering in the preview.',
    changed: 'Done. The buttons are rounder and your opening hours sit under the menu.'
  }
} as const

/** Preview scroll (pixels) over time. */
export const CHAT_SCROLL = [
  { at: 0, value: [0] },
  { at: 14.4, value: [0] },
  { at: 16, value: [520] },
  { at: 17, value: [0] },
  { at: 22.8, value: [0] },
  { at: 24, value: [520] },
  { at: 25, value: [700] },
  { at: 27.6, value: [700] },
  { at: 28.8, value: [0] }
]

export const CHAT_SCRIPT: SceneScript = {
  camera: [
    { at: 0, to: null, zoom: 1 },
    { at: 0.6, to: null, zoom: 1 },
    { at: 1.4, to: 'home-prompt', zoom: 1.55 },
    { at: 6.6, to: 'home-prompt', zoom: 1.55 },
    { at: 7.3, to: null, zoom: 1 },
    { at: 7.8, to: 'chat-list', zoom: 2 },
    { at: 9.4, to: 'chat-list', zoom: 2 },
    { at: 10.4, to: 'preview', zoom: 1.3 },
    { at: 13.4, to: 'preview', zoom: 1.3 },
    { at: 14, to: null, zoom: 1 },
    { at: 14.4, to: 'preview', zoom: 1.3 },
    { at: 16.8, to: 'preview', zoom: 1.3 },
    { at: 17.4, to: 'composer', zoom: 2.3 },
    { at: 20.4, to: 'composer', zoom: 2.3 },
    { at: 21, to: 'chat-last', zoom: 2 },
    { at: 22.6, to: 'chat-last', zoom: 2 },
    { at: 23.3, to: 'preview', zoom: 1.3 },
    { at: 25.2, to: 'preview', zoom: 1.3 },
    { at: 25.8, to: 'order-btn', zoom: 2.2 },
    { at: 27.4, to: 'order-btn', zoom: 2.2 },
    { at: 28.4, to: null, zoom: 1 }
  ],
  cursor: [
    { at: 0, to: { x: 900, y: 560 } },
    { at: 1, to: 'home-prompt' },
    { at: 5.8, to: 'home-prompt' },
    { at: 6.4, to: 'home-send' },
    { at: 8, to: { x: 300, y: 330 } },
    { at: 9.6, to: { x: 300, y: 330 } },
    { at: 10.6, to: { x: 820, y: 420 } },
    { at: 16.8, to: { x: 820, y: 420 } },
    { at: 17.4, to: 'composer' },
    { at: 19.9, to: 'composer' },
    { at: 20.2, to: 'send' },
    { at: 21, to: { x: 260, y: 420 } },
    { at: 22.6, to: { x: 260, y: 420 } },
    { at: 23.6, to: { x: 820, y: 420 } },
    { at: 26, to: 'order-btn' },
    { at: 27.6, to: 'order-btn' },
    { at: 29.6, to: { x: 900, y: 560 } }
  ],
  clicks: [1.3, 6.6, 17.5, 20.4, 26.4],
  chapters: [
    { at: 0, label: 'Describe your idea' },
    { at: 6.6, label: 'Watch it build' },
    { at: 17, label: 'Ask for a change' },
    { at: 23.2, label: 'Try it live' }
  ]
}

/** The bakery site in the preview at `t`: built part by part, then changed and tried. */
export function chatSiteAt(t: number): BakeryState {
  const changed = t >= CHAT.changeDone
  return {
    nav: t >= CHAT.site.nav,
    hero: t >= CHAT.site.hero,
    perks: t >= CHAT.site.perks,
    menu: t >= CHAT.site.menu,
    order: t >= CHAT.site.order,
    rounded: changed,
    hours: changed,
    ordered: t >= CHAT.ordered
  }
}
