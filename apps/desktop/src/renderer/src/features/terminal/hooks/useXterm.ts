import { useEffect, useRef } from 'react'
import { Terminal } from '@xterm/xterm'
import { FitAddon } from '@xterm/addon-fit'
import {
  onTerminalData,
  resizeTerminal,
  terminalOutput,
  writeTerminal
} from '@renderer/queries/terminal'
import { readEditorColors } from '@renderer/features/code/lib/editor-theme'
import { XTERM_OPTIONS, xtermTheme } from '../lib/xterm-options'

/**
 * Draws one of Forge's terminals in the element it returns: what it showed so far, then its
 * output as it comes, the person's typing sent to it, its size kept to the element's, and
 * its colours to the app's theme.
 */
export function useXterm(sessionId: string): { ref: React.RefObject<HTMLDivElement | null> } {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const term = new Terminal(XTERM_OPTIONS)
    const fit = new FitAddon()
    term.loadAddon(fit)
    // The theme's colours now, and again whenever the app switches light or dark.
    const paint = (): void => {
      term.options.theme = xtermTheme(readEditorColors(getComputedStyle(document.documentElement)))
    }
    paint()
    const themeWatch = new MutationObserver(paint)
    themeWatch.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme']
    })
    term.open(el)
    const fitToElement = (): void => {
      // Hidden (another tab showing): keep the last size.
      if (!el.offsetWidth || !el.offsetHeight) return
      fit.fit()
      resizeTerminal(sessionId, term.cols, term.rows)
    }
    fitToElement()
    term.focus()

    // Output that arrives before the earlier output is drawn is already part of it.
    let caughtUp = false
    const stopData = onTerminalData(sessionId, (data) => {
      if (caughtUp) term.write(data)
    })
    void terminalOutput(sessionId)
      .then((earlier) => term.write(earlier))
      .catch(() => {})
      .finally(() => (caughtUp = true))
    const typing = term.onData((data) => writeTerminal(sessionId, data))
    const sizes = new ResizeObserver(fitToElement)
    sizes.observe(el)
    return () => {
      themeWatch.disconnect()
      sizes.disconnect()
      typing.dispose()
      stopData()
      term.dispose()
    }
  }, [sessionId])
  return { ref }
}
