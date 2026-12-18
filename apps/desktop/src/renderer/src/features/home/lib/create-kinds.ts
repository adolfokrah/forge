import type { ProjectKind } from '@shared/models'
import { STARTER_CARDS, type StarterCard } from './starters'

// What Home can start: a design (sketched first, built into a website or mobile app later),
// a website or web app, a video project (Motion), a mobile app, or a desktop app. The choice changes the
// starters, the box's example and what Forge makes.

export type CreateKind = ProjectKind

export interface CreateKindOption {
  id: CreateKind
  title: string
  detail: string
  icon: 'design' | 'globe' | 'film' | 'phone' | 'desktop'
  /** Shown, but can't be picked yet. */
  comingSoon?: boolean
}

/** Home's choices, in order. */
export const CREATE_KINDS: CreateKindOption[] = [
  { id: 'design', title: 'Design', detail: 'Screens and ideas before you build', icon: 'design' },
  { id: 'web', title: 'Website or web app', detail: 'Sites, shops, dashboards', icon: 'globe' },
  { id: 'motion', title: 'Motion', detail: 'Launch films, clips, motion graphics', icon: 'film' },
  { id: 'mobile', title: 'Mobile app', detail: 'iPhone and Android', icon: 'phone' },
  { id: 'desktop', title: 'Desktop app', detail: 'Mac, Windows and Linux', icon: 'desktop' }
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

/** Mobile app starters before the first project. */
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

/** Desktop app starters before the first project. */
export const DESKTOP_CARDS: StarterCard[] = [
  {
    icon: 'document',
    title: 'A notes app',
    detail: 'Folders, search, saved on this computer',
    prompt:
      'A notes app for my computer with folders, search and Markdown, that saves notes as files in a folder I choose.'
  },
  {
    icon: 'app',
    title: 'A menu bar timer',
    detail: 'Focus sessions from the tray',
    prompt:
      'A focus timer that lives in the menu bar, with 25-minute sessions, a notification when time is up and a daily count.'
  },
  {
    icon: 'cart',
    title: 'A point of sale',
    detail: 'Products, cart, receipts',
    prompt:
      'A point of sale app for my shop with products, a cart, cash and card totals and printable receipts, working offline.'
  },
  {
    icon: 'house',
    title: 'A tool for my files',
    detail: 'Rename, resize, sort in bulk',
    prompt:
      'A desktop tool where I drop a folder of photos and it renames them by date, resizes them and sorts them into folders.'
  }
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

/** The starter cards for what's chosen. */
export function cardsFor(kind: CreateKind): StarterCard[] {
  if (kind === 'design') return DESIGN_CARDS
  if (kind === 'desktop') return DESKTOP_CARDS
  return kind === 'motion' ? MOTION_CARDS : kind === 'mobile' ? MOBILE_CARDS : STARTER_CARDS
}

/** The prompt box's example for what's chosen (and whether a folder or repository is attached). */
export function placeholderFor(kind: CreateKind, hasSource: boolean): string {
  if (kind === 'motion') return 'A 30-second launch video for my coffee app, with upbeat music…'
  if (kind === 'design') return 'The main screens for a meal planning app, to see the idea first…'
  if (kind === 'mobile') return 'An app for ordering coffee, with a menu, a cart and pickup times…'
  if (kind === 'desktop')
    return 'A notes app for my computer that saves notes in a folder I choose…'
  return hasSource
    ? 'What should the AI do with it? Describe it in your own words…'
    : 'A website for my bakery in Osu, with the menu and opening hours…'
}
