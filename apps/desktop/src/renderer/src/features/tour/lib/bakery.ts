// What the demo bakery site says. Shared by the chat and Artifacts clips.

export const MENU = [
  { name: 'Country sourdough', note: '36-hour ferment, dark crust', price: '$9' },
  { name: 'Seeded rye', note: 'Sunflower, flax and caraway', price: '$8' },
  { name: 'Almond croissant', note: 'Twice baked, frangipane', price: '$4.50' },
  { name: 'Cardamom bun', note: 'Swedish style, pearl sugar', price: '$4' },
  { name: 'Berry frangipane tart', note: 'Whatever the market has', price: '$6' },
  { name: 'Olive focaccia', note: 'Rosemary and sea salt', price: '$7' }
]

export const PERKS = [
  { icon: 'clock', title: '36-hour sourdough', text: 'Slow fermented for flavour you can taste.' },
  { icon: 'heart', title: 'Organic local flour', text: 'Milled two valleys over, every week.' },
  { icon: 'flame', title: 'Baked before sunrise', text: 'Out of the oven by seven, every day.' }
] as const

export const HOURS = [
  { days: 'Tuesday to Friday', time: '7:00 – 15:00' },
  { days: 'Saturday and Sunday', time: '8:00 – 14:00' },
  { days: 'Monday', time: 'Closed' }
]

/** Which parts of the bakery site show, and how. */
export interface BakeryState {
  nav: boolean
  hero: boolean
  perks: boolean
  menu: boolean
  order: boolean
  rounded: boolean
  hours: boolean
  ordered: boolean
  /** The hero's layout and headline (the Artifacts clip changes both). */
  heroVariant?: 'bold' | 'editorial' | 'split'
  headline?: string
  /** The Select tool over the hero: hovering, or picked. */
  pick?: 'hover' | 'picked' | null
}

/** The whole site, as built. */
export const BUILT: BakeryState = {
  nav: true,
  hero: true,
  perks: true,
  menu: true,
  order: true,
  rounded: false,
  hours: false,
  ordered: false
}
