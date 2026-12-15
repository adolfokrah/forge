import { CircleHalf as Contrast } from '@phosphor-icons/react'
import { Alert, AlertDescription } from '@renderer/components/ui/alert'
import { Button } from '@renderer/components/ui/button'
import { PANEL_LABEL, PANEL_NOTE } from '../lib/classes'
import { useStyleVars } from '../hooks/useStyleVars'
import type { StyleVar } from '../types'
import { PanelHeader } from './PanelHeader'
import { StyleRow } from './StyleRow'

/**
 * The site's look, edited directly: each variable in style.css, with a colour picker for
 * colours. A change is written at once and every frame reloads with it, no AI involved.
 */
export function StyleEditor({
  projectId,
  version,
  live,
  changes,
  onApply,
  onClose
}: {
  projectId: string
  version: number
  /** Sets a variable in every frame at once (no reload). */
  live: (name: string, value: string) => void
  changes: number
  onApply: () => void
  onClose: () => void
}): React.JSX.Element {
  const { list, error, save } = useStyleVars({ projectId, version })
  const groups: [string, StyleVar[]][] = [
    ['Colours', list.filter((v) => v.kind === 'colour')],
    ['Fonts', list.filter((v) => v.kind === 'font')],
    ['Sizes, corners and spacing', list.filter((v) => v.kind === 'size')]
  ]
  return (
    <>
      <PanelHeader icon={<Contrast />} title="Site style" onClose={onClose} />
      <p className={PANEL_NOTE}>
        Every frame uses these. Change one and all frames follow at once. Ask the AI in the chat for
        bigger changes (&ldquo;make it warmer&rdquo;, &ldquo;use a serif for headings&rdquo;).
      </p>
      <Button size="sm" onClick={onApply}>
        Apply to my site
        {changes > 0 && (
          <span className="rounded-full bg-ink px-1.5 text-[11.5px] text-paper">{changes}</span>
        )}
      </Button>
      <p className={PANEL_NOTE}>
        Changes here only affect the board. Apply to my site updates your site&apos;s own colours,
        fonts and sizes so every page follows.
      </p>
      {error && (
        <Alert variant="destructive" className="text-[13px]">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      {groups.map(
        ([label, items]) =>
          items.length > 0 && (
            <div key={label} className="flex flex-col gap-1.5">
              <div className={PANEL_LABEL}>{label}</div>
              {items.map((v) => (
                <StyleRow
                  key={v.name}
                  v={v}
                  onChange={(value, wait) => save(v.name, value, wait)}
                  onLive={(value) => live(v.name, value)}
                />
              ))}
            </div>
          )
      )}
    </>
  )
}
