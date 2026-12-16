import type { MotionVideo } from '@shared/models'
import { CHAT } from './chat-scene'

// The Strada shop (a running and sneaker brand), the site in the website's hero video. Its
// copy and photos come from the old hero scene (apps/website/scenes/build-hero.py).

/** A product in the shop's grid: its photo (a file in the scenes' assets folder) and copy. */
export interface StradaProduct {
  photo: string
  name: string
  sub: string
  price: string
}

export const STRADA_PRODUCTS: StradaProduct[] = [
  { photo: 'model-grey.jpg', name: 'Strada Court – Everyday', sub: '3 colours', price: '€149' },
  { photo: 'model-stool.jpg', name: 'Strada 02 – Road', sub: '4 colours', price: '€179' },
  { photo: 'model-orange.jpg', name: 'Strada Low – Canvas', sub: '2 colours', price: '€99' },
  { photo: 'pair-red.jpg', name: 'Strada Pace – Light', sub: '3 colours', price: '€169' }
]

/** More pairs for the shop page. */
export const STRADA_MORE: StradaProduct[] = [
  { photo: 'pair-dark.jpg', name: 'Strada Night – Trail', sub: '2 colours', price: '€189' },
  { photo: 'pair-stripes.jpg', name: 'Strada Stripe – Retro', sub: '3 colours', price: '€119' },
  { photo: 'model-white.jpg', name: 'Strada High – Leather', sub: '2 colours', price: '€129' },
  { photo: 'run-sunset.jpg', name: 'Strada 02 – Night run', sub: '1 colour', price: '€179' }
]

/** Which parts of the Strada site show, and how. */
export interface StradaState {
  nav: boolean
  hero: boolean
  promo: boolean
  grid: boolean
  footer: boolean
  /** Asked for in the chat: rounder buttons and a free returns line. */
  rounded: boolean
  returns: boolean
  /** The first pair was added to the bag. */
  added: boolean
}

/** The whole site, as built. */
export const STRADA_BUILT: StradaState = {
  nav: true,
  hero: true,
  promo: true,
  grid: true,
  footer: true,
  rounded: false,
  returns: false,
  added: false
}

/** A photo's address: the recording's assets folder, or nothing (it isn't bundled into Forge). */
export function stradaPhoto(assets: string | null, photo: string): string | undefined {
  return assets ? `url("${assets}${photo}")` : undefined
}

/** The Strada site at `t` in the websites clip: built part by part, then changed and tried. */
export function stradaSiteAt(t: number): StradaState {
  const changed = t >= CHAT.changeDone
  return {
    nav: t >= CHAT.site.nav,
    hero: t >= CHAT.site.hero,
    promo: t >= CHAT.site.perks,
    grid: t >= CHAT.site.menu,
    footer: t >= CHAT.site.order,
    rounded: changed,
    returns: changed,
    added: t >= CHAT.ordered
  }
}

/** The promo ad in Motion's list of videos. */
export const STRADA_VIDEO: MotionVideo = {
  id: 'strada-02-promo',
  name: 'Strada 02 promo',
  updatedAt: '2026-12-16T09:00:00.000Z',
  renders: []
}

/** The product page's details, under Add to bag. */
export const STRADA_DETAILS: [string, string][] = [
  ['Cushioning', 'Responsive foam that gives back on every stride.'],
  ['Upper', 'Engineered knit that breathes and holds the foot.'],
  ['Outsole', 'Rubber that grips wet streets and lasts the miles.'],
  ['Delivery', 'Free next-day delivery and 30-day returns.']
]
