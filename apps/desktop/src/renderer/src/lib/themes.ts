/** A colour theme the person can pick in Settings › Appearance. "system" follows the OS. */
export type ThemeId =
  'dark' | 'light' | 'system' | 'graphite-dark' | 'graphite-light' | 'ember' | 'moss'

/** How a theme draws: dark or light underneath, and the palette that re-colours it (if any). */
export interface ThemeLook {
  mode: 'dark' | 'light'
  /** The value of data-palette on <html> (theme.css), or null for Forge's own colours. */
  palette: string | null
}

/** Every theme but "system", and how it draws. */
export const THEME_LOOKS: Record<Exclude<ThemeId, 'system'>, ThemeLook> = {
  dark: { mode: 'dark', palette: null },
  light: { mode: 'light', palette: null },
  'graphite-dark': { mode: 'dark', palette: 'graphite' },
  'graphite-light': { mode: 'light', palette: 'graphite' },
  ember: { mode: 'dark', palette: 'ember' },
  moss: { mode: 'light', palette: 'moss' }
}

/** Theme ids saved before they were renamed, and what they became. */
export const RENAMED_THEMES: Record<string, ThemeId> = {
  'orca-dark': 'graphite-dark',
  'orca-light': 'graphite-light'
}

/** The look a theme has right now: "system" picks Forge's dark or light by the OS. */
export function lookOf(theme: ThemeId, systemDark: boolean): ThemeLook {
  if (theme === 'system') return THEME_LOOKS[systemDark ? 'dark' : 'light']
  return THEME_LOOKS[theme] ?? THEME_LOOKS.dark
}
