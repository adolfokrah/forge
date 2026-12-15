import { OS_NAME } from '@renderer/lib/osWords'

/** The themes, each with the swatch the design draws for it. */
export const THEMES: { id: 'dark' | 'light' | 'system'; label: string; swatch: string }[] = [
  {
    id: 'dark',
    label: 'Dark Modern',
    swatch: 'bg-[linear-gradient(135deg,var(--swatch-dark)_50%,var(--swatch-dark-2)_50%)]'
  },
  {
    id: 'light',
    label: 'Light Modern',
    swatch: 'bg-[linear-gradient(135deg,var(--swatch-light)_50%,var(--swatch-light-2)_50%)]'
  },
  {
    id: 'system',
    label: `Match ${OS_NAME === 'your system' ? 'system' : OS_NAME}`,
    swatch: 'bg-[linear-gradient(90deg,var(--swatch-dark)_50%,var(--swatch-light)_50%)]'
  }
]

/** The Code tab's text sizes, smallest to largest. */
export const CODE_SIZE = { min: 11, max: 20, default: 13 }
