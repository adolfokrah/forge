import type { FigmaScreen } from '@shared/models'
import { addFigma, openFigma } from '../drafts-store'
import { figmaDraft } from '../lib/figma-screens'

/** Closing the Figma picker, and attaching the picked screens (which closes it too). */
export function useFigmaAttach(
  scope: string,
  path: string
): {
  close: () => void
  attach: (
    file: { name: string; screens: FigmaScreen[] } | null,
    picked: string[],
    thumbs: Record<string, string | null>
  ) => void
} {
  const close = (): void => openFigma(scope, null)
  const attach = (
    file: { name: string; screens: FigmaScreen[] } | null,
    picked: string[],
    thumbs: Record<string, string | null>
  ): void => {
    if (!file) return
    addFigma(scope, figmaDraft(file, path, picked, thumbs))
    close()
  }
  return { close, attach }
}
