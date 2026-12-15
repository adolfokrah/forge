import { Button } from '@renderer/components/ui/WorkbenchButton'
import { Icon } from '@renderer/components/ui/Icon'
import { useStyleVars } from '../hooks/useStyleVars'
import type { StyleVar } from '../types'
import { StyleRow } from './StyleRow'

/* ---------- the site's style ---------- */

/**
 * The site's look, edited directly: each variable in style.css, with a colour picker for
 * colours. A change is written at once and every frame reloads with it, no AI involved.
 */
export function StyleEditor({
  projectId,
  version,
  live,
  changes,
  onApply
}: {
  projectId: string
  version: number
  /** Sets a variable in every frame at once (no reload). */
  live: (name: string, value: string) => void
  changes: number
  onApply: () => void
}): React.JSX.Element {
  const { list, error, save } = useStyleVars({ projectId, version })
  const groups: [string, StyleVar[]][] = [
    ['Colours', list.filter((v) => v.kind === 'colour')],
    ['Fonts', list.filter((v) => v.kind === 'font')],
    ['Sizes, corners and spacing', list.filter((v) => v.kind === 'size')]
  ]
  return (
    <>
      <h3>
        <Icon name="symbol-color" />
        Site style
      </h3>
      <div className="muted small">
        Every frame uses these. Change one and all frames follow at once. Ask the AI in the chat for
        bigger changes (&ldquo;make it warmer&rdquo;, &ldquo;use a serif for headings&rdquo;).
      </div>
      <Button onClick={onApply}>
        <Icon name="cloud-upload" size={14} /> Apply to my site
        {changes > 0 && <span className="art-count">{changes}</span>}
      </Button>
      <div className="muted small">
        Changes here only affect the board. Apply to my site updates your site&apos;s own colours,
        fonts and sizes so every page follows.
      </div>
      {error && <div className="msg-error">{error}</div>}
      {groups.map(
        ([label, items]) =>
          items.length > 0 && (
            <div key={label}>
              <div className="section-label">{label}</div>
              <div className="art-vars">
                {items.map((v) => (
                  <StyleRow
                    key={v.name}
                    v={v}
                    onChange={(value, wait) => save(v.name, value, wait)}
                    onLive={(value) => live(v.name, value)}
                  />
                ))}
              </div>
            </div>
          )
      )}
    </>
  )
}
