import type { ITerminalOptions, ITheme } from '@xterm/xterm'
import type { EditorColors } from '@renderer/features/code/lib/editor-theme'

// How Forge's terminals look: the theme's ink and text, its blue cursor, in Google Sans Code
// (bundled with the app). The colours come from theme.css, so light and dark both fit.

/** xterm's settings for every terminal in Forge (its colours: xtermTheme). */
export const XTERM_OPTIONS: ITerminalOptions = {
  fontFamily: "'Google Sans Code Variable', ui-monospace, Menlo, monospace",
  fontSize: 13,
  lineHeight: 1.25,
  cursorBlink: true,
  allowProposedApi: false,
  scrollback: 5000,
  macOptionIsMeta: true
}

/** A terminal's colours from the design's tokens: ink background, text, the brand cursor. */
export function xtermTheme(c: EditorColors): ITheme {
  return {
    background: c.ink,
    foreground: c.paper,
    cursor: c.brand,
    cursorAccent: c.ink,
    // The brand at about a third, as the editor's selection.
    selectionBackground: `${c.brand}59`
  }
}
