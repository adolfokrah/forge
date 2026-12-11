import type { FigmaScreen } from '@shared/models'
import { useFigmaScreens } from '@renderer/queries/attachments'

/** A .fig file's name and screens, or why they couldn't be read. */
export function useFigmaFile(path: string): {
  file: { name: string; screens: FigmaScreen[] } | null
  error: string | null
} {
  const fileQ = useFigmaScreens(path)
  const file = fileQ.data ?? null
  const error = fileQ.error?.message ?? null
  return { file, error }
}
