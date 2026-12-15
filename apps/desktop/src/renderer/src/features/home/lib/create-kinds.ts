import type { ProjectKind } from '@shared/models'
import { STARTER_CARDS, STARTERS, type StarterCard } from './starters'

// What Home can start: a design (sketched first, built into a website or phone app later),
// a website or web app, a video project (Motion), or a phone app. The choice changes the
// starters, the box's example and what Forge makes.

export type CreateKind = ProjectKind

export interface CreateKindOption {
  id: CreateKind
  title: string
  detail: string
  icon: 'design' | 'globe' | 'film' | 'phone'
  /** Shown, but can't be picked yet. */
  comingSoon?: boolean
}

/** Home's choices, in order. */
export const CREATE_KINDS: CreateKindOption[] = [
  { id: 'design', title: 'Design', detail: 'Screens and ideas before you build', icon: 'design' },
  { id: 'web', title: 'Website or web app', detail: 'Sites, shops, dashboards', icon: 'globe' },
  { id: 'motion', title: 'Motion', detail: 'Launch films, clips, motion graphics', icon: 'film' },
  { id: 'mobile', title: 'Mobile app', detail: 'iPhone and Android', icon: 'phone' }
]

/** Video starters before the first project: the same shape as the site ones. */
export const MOTION_CARDS: StarterCard[] = [
  {
    icon: 'rocket',
    title: 'A launch film',
    detail: '30 seconds that show what you built',
    prompt:
      'A 30-second launch video for my product, showing what it does, three key features and a call to action at the end, with music.'
  },
  {
    icon: 'clip',
    title: 'A social clip',
    detail: 'Vertical, 15 seconds, made to stop the scroll',
    prompt:
      'A vertical 15-second clip for Instagram and TikTok announcing my new product, with bold animated text and music.'
  },
  {
    icon: 'explainer',
    title: 'An explainer',
    detail: 'How it works, step by step',
    prompt:
      'A one-minute explainer video that walks through how my service works in three simple steps, with captions.'
  },
  {
    icon: 'sparkle',
    title: 'A logo reveal',
    detail: 'Your logo, animated',
    prompt: 'A 6-second animated reveal of my logo with a sound effect, to open my videos.'
  }
]

/** Video starter chips once there are projects. */
export const MOTION_STARTERS: [label: string, prompt: string][] = [
  ['Launch film', MOTION_CARDS[0].prompt],
  ['Social clip', MOTION_CARDS[1].prompt],
  ['Explainer', MOTION_CARDS[2].prompt],
  ['Logo reveal', MOTION_CARDS[3].prompt],
  ['Product demo', 'A 45-second product demo video that shows my app’s main screens in action.'],
  ['Event promo', 'A 20-second promo video for my event with the date, place and a countdown.']
]

/** Phone app starters before the first project. */
export const MOBILE_CARDS: StarterCard[] = [
  {
    icon: 'cart',
    title: 'An ordering app',
    detail: 'Menu, cart and pickup times',
    prompt:
      'A coffee ordering app with a menu by category, a cart, pickup times and an orders screen.'
  },
  {
    icon: 'app',
    title: 'A habit tracker',
    detail: 'Daily check-ins and streaks',
    prompt:
      'A habit tracker app where I add habits, check them off each day, see streaks and get a reminder.'
  },
  {
    icon: 'house',
    title: 'An app for my business',
    detail: 'Services, bookings, contact',
    prompt:
      'An app for my salon with our services and prices, booking an appointment and a way to contact us.'
  },
  {
    icon: 'document',
    title: 'A journal',
    detail: 'Entries, photos and moods',
    prompt: 'A journal app with daily entries, photos from my camera roll and a mood for each day.'
  }
]

/** Phone app starter chips once there are projects. */
export const MOBILE_STARTERS: [label: string, prompt: string][] = [
  ['Ordering app', MOBILE_CARDS[0].prompt],
  ['Habit tracker', MOBILE_CARDS[1].prompt],
  ['Bookings', MOBILE_CARDS[2].prompt],
  ['Journal', MOBILE_CARDS[3].prompt],
  ['Workout log', 'A workout log app to track exercises, sets and weights, with progress charts.'],
  ['Event app', 'An app for my event with the schedule, speakers, a map and announcements.']
]

/** Design starters before the first project. */
export const DESIGN_CARDS: StarterCard[] = [
  {
    icon: 'app',
    title: 'Screens for an app idea',
    detail: 'The main screens, to see it first',
    prompt:
      'Design the main screens for a meal planning app: a week view, a recipe page and a shopping list.'
  },
  {
    icon: 'house',
    title: 'A homepage, three ways',
    detail: 'Compare directions side by side',
    prompt:
      'Design three different directions for the homepage of my bakery: warm, minimal and bold.'
  },
  {
    icon: 'cart',
    title: 'A checkout flow',
    detail: 'Cart, details and payment',
    prompt:
      'Design a checkout flow for a small online shop: cart, delivery details, payment and confirmation.'
  },
  {
    icon: 'document',
    title: 'A style for my brand',
    detail: 'Colours, type and components',
    prompt:
      'Make a style for my brand, a calm skincare company: colours, fonts, buttons, inputs and cards.'
  }
]

/** Design starter chips once there are projects. */
export const DESIGN_STARTERS: [label: string, prompt: string][] = [
  ['App screens', DESIGN_CARDS[0].prompt],
  ['Homepage options', DESIGN_CARDS[1].prompt],
  ['Checkout flow', DESIGN_CARDS[2].prompt],
  ['Brand style', DESIGN_CARDS[3].prompt],
  [
    'Dashboard',
    'Design a dashboard for a small gym: members, classes today and revenue this month.'
  ],
  ['Onboarding', 'Design a three-step onboarding for a language learning app.']
]

/** The starter cards for what's chosen. */
export function cardsFor(kind: CreateKind): StarterCard[] {
  if (kind === 'design') return DESIGN_CARDS
  return kind === 'motion' ? MOTION_CARDS : kind === 'mobile' ? MOBILE_CARDS : STARTER_CARDS
}

/** The starter chips for what's chosen. */
export function startersFor(kind: CreateKind): [string, string][] {
  if (kind === 'design') return DESIGN_STARTERS
  return kind === 'motion' ? MOTION_STARTERS : kind === 'mobile' ? MOBILE_STARTERS : STARTERS
}

/** The prompt box's example for what's chosen (and whether a folder or repository is attached). */
export function placeholderFor(kind: CreateKind, hasSource: boolean): string {
  if (kind === 'motion') return 'A 30-second launch video for my coffee app, with upbeat music…'
  if (kind === 'design') return 'The main screens for a meal planning app, to see the idea first…'
  if (kind === 'mobile') return 'An app for ordering coffee, with a menu, a cart and pickup times…'
  return hasSource
    ? 'What should the AI do with it? Describe it in your own words…'
    : 'A website for my bakery in Osu, with the menu and opening hours…'
}
