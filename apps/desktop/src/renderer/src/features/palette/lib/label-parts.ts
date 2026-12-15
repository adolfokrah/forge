import type { Highlight } from '../types'

/** A run of letters in a command's label, and whether the query matched them. */
export interface LabelRun {
  text: string
  marked: boolean
}

/**
 * Splits "Preferences: Toggle Light/Dark Theme" into its area ("Preferences:") and its action
 * ("Toggle Light/Dark Theme"), each as matched and unmatched runs, so the palette can colour both.
 */
export function labelParts(label: string, h: Highlight): { area: LabelRun[]; action: LabelRun[] } {
  const colon = label.indexOf(': ')
  const marked = new Set<number>(
    h.kind === 'run'
      ? Array.from({ length: h.length }, (_, i) => h.at + i)
      : h.kind === 'letters'
        ? h.indices
        : []
  )
  const runs = (from: number, to: number): LabelRun[] => {
    const out: LabelRun[] = []
    for (let i = from; i < to; i++) {
      const last = out[out.length - 1]
      if (last && last.marked === marked.has(i)) last.text += label[i]
      else out.push({ text: label[i], marked: marked.has(i) })
    }
    return out
  }
  if (colon < 0) return { area: [], action: runs(0, label.length) }
  return { area: runs(0, colon + 1), action: runs(colon + 2, label.length) }
}
