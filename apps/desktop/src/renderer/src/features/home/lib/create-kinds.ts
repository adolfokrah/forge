import type { ProjectKind } from '@shared/models'
import { STARTER_CARDS, STARTERS, type StarterCard } from './starters'

// What Home can start: a website or web app, a video project (Motion), or a phone app
// (not yet). The choice changes the starters, the box's example and what Forge makes.

export type CreateKind = ProjectKind | 'mobile'

export interface CreateKindOption {
  id: CreateKind
  title: string
  detail: string
  icon: 'globe' | 'film' | 'phone'
  /** Shown, but can't be picked yet. */
  comingSoon?: boolean
}

/** Home's choices, in order. */
export const CREATE_KINDS: CreateKindOption[] = [
  { id: 'web', title: 'Website or web app', detail: 'Sites, shops, dashboards', icon: 'globe' },
  { id: 'motion', title: 'Motion', detail: 'Launch films, clips, motion graphics', icon: 'film' },
  {
    id: 'mobile',
    title: 'Mobile app',
    detail: 'iPhone and Android',
    icon: 'phone',
    comingSoon: true
  }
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

/** The starter cards for what's chosen. */
export function cardsFor(kind: CreateKind): StarterCard[] {
  return kind === 'motion' ? MOTION_CARDS : STARTER_CARDS
}

/** The starter chips for what's chosen. */
export function startersFor(kind: CreateKind): [string, string][] {
  return kind === 'motion' ? MOTION_STARTERS : STARTERS
}

/** The prompt box's example for what's chosen (and whether a folder or repository is attached). */
export function placeholderFor(kind: CreateKind, hasSource: boolean): string {
  if (kind === 'motion') return 'A 30-second launch video for my coffee app, with upbeat music…'
  return hasSource
    ? 'What should the AI do with it? Describe it in your own words…'
    : 'A website for my bakery in Osu, with the menu and opening hours…'
}
