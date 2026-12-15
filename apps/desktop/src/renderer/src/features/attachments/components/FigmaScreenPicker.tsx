import { MAX_ATTACHMENTS } from '@shared/constants'
import { Icon } from '@renderer/components/ui/Icon'
import { Button, IconButton } from '@renderer/components/ui/WorkbenchButton'
import { COMPUTER } from '@renderer/lib/osWords'
import { useFigmaFile } from '../hooks/useFigmaFile'
import { useScreenPicker } from '../hooks/useScreenPicker'
import { useFigmaThumbnails } from '../hooks/useFigmaThumbnails'
import { useFigmaAttach } from '../hooks/useFigmaAttach'
import { FigmaKindTabs } from './FigmaKindTabs'
import { FigmaScreenCard } from './FigmaScreenCard'

/** The dialog for picking which screens of one .fig file to build. */
export function FigmaScreenPicker({
  scope,
  path
}: {
  scope: string
  path: string
}): React.JSX.Element {
  const { file, error } = useFigmaFile(path)
  const { query, setQuery, tab, setKind, counts, shown, ids, picked, toggle } =
    useScreenPicker(file)
  const thumbs = useFigmaThumbnails(path, ids)
  const { close, attach } = useFigmaAttach(scope, path)

  return (
    <div className="modal-overlay open">
      <div className="modal figma-modal" role="dialog" aria-labelledby="figma-t">
        <div className="modal-head">
          <Icon name="symbol-color" size={20} />
          <h2 className="h2" id="figma-t">
            {file ? file.name : 'Figma design'}
          </h2>
          <IconButton title="Close" onClick={close}>
            <Icon name="close" />
          </IconButton>
        </div>
        <div className="modal-body">
          {!file && !error && (
            <div className="thinking">
              <Icon name="loading" spin /> Reading the design… (the first time, Forge also sets up
              its Figma reader)
            </div>
          )}
          {error && <div className="msg-error">{error}</div>}
          {file && (
            <>
              <p className="muted" style={{ margin: 0 }}>
                Pick the screens to build (up to {MAX_ATTACHMENTS}). Forge gives the AI their
                layout, text, colours, fonts, images and icons.
              </p>
              <input
                className="input"
                style={{ height: 28 }}
                autoFocus
                placeholder={`Search ${file.screens.length} screens`}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              {!query && (
                <FigmaKindTabs tab={tab} counts={counts} picked={picked.length} onPick={setKind} />
              )}
              <div className="figma-grid">
                {shown.slice(0, 60).map((s) => (
                  <FigmaScreenCard
                    key={s.id}
                    screen={s}
                    thumb={thumbs[s.id]}
                    picked={picked.includes(s.id)}
                    onToggle={() => toggle(s.id)}
                  />
                ))}
              </div>
              {shown.length > 60 && (
                <small className="muted">
                  Showing 60 of {shown.length}. Search to find others.
                </small>
              )}
              {!shown.length && <small className="muted">No screens match.</small>}
            </>
          )}
        </div>
        <div className="modal-foot">
          <span className="left">
            <Icon name="lock" size={14} />
            Read on this {COMPUTER}. Nothing is sent to Figma.
          </span>
          <Button variant="secondary" onClick={close}>
            Cancel
          </Button>
          <Button disabled={!picked.length} onClick={() => attach(file, picked, thumbs)}>
            Attach {picked.length > 1 ? `${picked.length} screens` : 'screen'}
          </Button>
        </div>
      </div>
    </div>
  )
}
