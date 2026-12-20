import { OS_NAME } from '@renderer/lib/osWords'
import type { ThemeId } from '@renderer/lib/themes'

/** The colours a theme's little picture uses (a sidebar, a chat bubble, a text box). */
export interface ThemeArt {
  page: string
  side: string
  bubble: string
  box: string
  boxLine: string
  text: string
  brand: string
}

/** Forge's own dark and light pictures (also the two halves of "match the system"). */
export const DARK_ART: ThemeArt = {
  page: '#070708',
  side: '#111114',
  bubble: '#1f1f24',
  box: '#15151a',
  boxLine: 'rgb(255 255 255 / 0.15)',
  text: 'rgb(255 255 255 / 0.2)',
  brand: '#2f71e3'
}

export const LIGHT_ART: ThemeArt = {
  page: '#ffffff',
  side: '#f1f1f3',
  bubble: '#e6e6ea',
  box: '#ffffff',
  boxLine: 'rgb(0 0 0 / 0.1)',
  text: 'rgb(0 0 0 / 0.15)',
  brand: '#0b57d0'
}

/** The themes in Settings › Appearance, each with the colours of its little window picture. */
export const THEMES: { id: ThemeId; label: string; art: ThemeArt | null }[] = [
  {
    id: 'graphite-dark',
    label: 'Graphite Dark',
    art: {
      page: '#151515',
      side: '#2a2a2a',
      bubble: '#242424',
      box: '#1e1e1e',
      boxLine: 'rgb(255 255 255 / 0.16)',
      text: 'rgb(255 255 255 / 0.2)',
      brand: '#4d7cff'
    }
  },
  {
    id: 'graphite-light',
    label: 'Graphite Light',
    art: {
      page: '#ffffff',
      side: '#fafafa',
      bubble: '#ebebeb',
      box: '#ffffff',
      boxLine: 'rgb(0 0 0 / 0.14)',
      text: 'rgb(0 0 0 / 0.15)',
      brand: '#1447e6'
    }
  },
  { id: 'dark', label: 'Dark Modern', art: DARK_ART },
  { id: 'light', label: 'Light Modern', art: LIGHT_ART },
  {
    id: 'system',
    label: `Match ${OS_NAME === 'your system' ? 'system' : OS_NAME}`,
    art: null
  },
  {
    id: 'ember',
    label: 'Ember',
    art: {
      page: '#1a1715',
      side: '#0e0c0b',
      bubble: '#26211e',
      box: '#1f1b18',
      boxLine: 'rgb(255 240 225 / 0.16)',
      text: 'rgb(255 240 225 / 0.2)',
      brand: '#ff6a2b'
    }
  },
  {
    id: 'moss',
    label: 'Moss',
    art: {
      page: '#f8f9f6',
      side: '#eff1ec',
      bubble: '#e4e8df',
      box: '#ffffff',
      boxLine: 'rgb(21 26 22 / 0.14)',
      text: 'rgb(21 26 22 / 0.16)',
      brand: '#1f7a5c'
    }
  }
]

/** The Code tab's text sizes, smallest to largest. */
export const CODE_SIZE = { min: 11, max: 20, default: 13 }
