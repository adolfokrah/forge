import type { ArtifactComponent, ArtifactFrame } from '@shared/models'
import { Button } from '@renderer/components/ui/WorkbenchButton'
import { Icon } from '@renderer/components/ui/Icon'
import { cn } from '@renderer/lib/cn'
import { useBuildDialog } from '../hooks/useBuildDialog'
import { KIND } from '../lib/constants'
import { componentsUsedBy } from '../lib/frames'

/* ---------- Build this ---------- */

/** Build this: what the AI gets (the frames, the ones that go with them, their notes) and what it's asked. */
export function BuildDialog({
  projectId,
  ids,
  image,
  frames,
  base,
  onClose,
  onStarted,
  styleChanges,
  components
}: {
  projectId: string
  ids: string[]
  image: Uint8Array | null
  frames: ArtifactFrame[]
  base: string
  onClose: () => void
  onStarted: (ids: string[], withStyle: boolean) => void
  /** Style changes on the board that aren't on the site yet. */
  styleChanges: number
  /** The board's components (the ones these frames use are sent too). */
  components: ArtifactComponent[]
}): React.JSX.Element {
  const { chosen, linked, first, ask, setAsk, withStyle, setWithStyle, busy, error, notes, start } =
    useBuildDialog({ projectId, ids, image, frames, onStarted, styleChanges })
  const used = componentsUsedBy([...chosen, ...linked], components)

  return (
    <div
      className="modal-overlay open"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="modal art-build" role="dialog" aria-label="Build this">
        <div className="art-build-head">
          {first && base && (
            <div className={cn('thumb', first.size === 'phone' && 'phone')}>
              <iframe
                title={first.name}
                src={`${base}/${first.id}.html?v=${first.version}`}
                sandbox="allow-scripts"
                tabIndex={-1}
                style={{ width: first.w, height: first.h }}
              />
            </div>
          )}
          <div>
            <div className="h2">
              Build {chosen.length === 1 ? `“${first?.name}”` : `${chosen.length} frames`} into your
              site
            </div>
            <div className="muted small">
              The AI builds it properly in your project, with your pages and data, and saves a
              version you can undo in History.
            </div>
          </div>
        </div>
        <div className="modal-body">
          <label className="field">
            <span>What should the AI do with it?</span>
            <textarea
              className="input"
              rows={3}
              value={ask}
              onChange={(e) => setAsk(e.target.value)}
            />
          </label>
          {styleChanges > 0 && (
            <label className="art-check">
              <input
                type="checkbox"
                checked={withStyle}
                onChange={(e) => setWithStyle(e.target.checked)}
              />
              <span>
                Also apply my{' '}
                {styleChanges === 1 ? 'style change' : `${styleChanges} style changes`} to the whole
                site
                <small>
                  {withStyle
                    ? 'Your new colours, fonts and sizes go on every page, not just this one.'
                    : 'This page is built with your site’s current look, so it matches the rest. Your style changes stay on the board until you apply them.'}
                </small>
              </span>
            </label>
          )}
          <div>
            <div className="section-label">What the AI gets</div>
            <div className="art-brief">
              {chosen.map((f) => (
                <div key={f.id} className="art-row">
                  <Icon name="browser" size={14} />
                  <span>
                    {f.name}
                    <small>The frame itself</small>
                  </span>
                </div>
              ))}
              {linked.map((f) => (
                <div key={f.id} className="art-row">
                  <Icon name={f.size === 'phone' ? 'device-mobile' : 'link'} size={14} />
                  <span>
                    {f.name}
                    <small>{f.size === 'phone' ? 'The phone version' : 'Goes with it'}</small>
                  </span>
                </div>
              ))}
              {used.map((c) => (
                <div key={c.name} className="art-row">
                  <Icon name="symbol-class" size={14} />
                  <span>
                    {c.title}
                    <small>
                      {c.source
                        ? `Component, built as your site’s ${c.source.split('/').pop()}`
                        : 'Component, added to your site once and reused'}
                    </small>
                  </span>
                </div>
              ))}
              {notes.map((n) => (
                <div key={n.id} className="art-row">
                  <span className={cn('dot', `kind-${n.kind}`)}>
                    <Icon name={KIND[n.kind].icon} size={10} />
                  </span>
                  <span>
                    {n.text}
                    <small>
                      {KIND[n.kind].label} on {n.frame}
                    </small>
                  </span>
                </div>
              ))}
              <div className="art-row">
                <Icon name="symbol-color" size={14} />
                <span>
                  Colors and fonts
                  <small>Added to the project’s design notes, so later pages match</small>
                </span>
              </div>
            </div>
          </div>
          {error && <div className="msg-error">{error}</div>}
        </div>
        <div className="modal-foot">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button disabled={busy || !ask.trim()} onClick={() => void start()}>
            <Icon name="rocket" size={14} /> {busy ? 'Starting…' : 'Start building'}
          </Button>
        </div>
      </div>
    </div>
  )
}
