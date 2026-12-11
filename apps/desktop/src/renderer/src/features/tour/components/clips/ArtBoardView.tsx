import { cn } from '@renderer/lib/cn'
import { ART, boardViewAt } from '../../lib/artifacts-scene'
import { ArtWorld } from './ArtWorld'
import { ArtFrameActions } from './ArtFrameActions'
import { ArtTextEdits } from './ArtTextEdits'
import { ArtTopPills } from './ArtTopPills'
import { ArtDock } from './ArtDock'
import { ArtInspector } from './ArtInspector'
import { ArtBuildDialog } from './ArtBuildDialog'

/** The Artifacts tab as the app lays it out: the board, its dock and the inspector. */
export function ArtBoardView({ t }: { t: number }): React.JSX.Element {
  const view = boardViewAt(t)
  const selected = t >= ART.selected
  const editing = t >= ART.editsBar && t < ART.editsSent
  const dialog = t >= ART.buildOpen && t < ART.started

  return (
    <div
      className={cn('art', selected && 'with-panel')}
      style={{ '--panel-w': '280px' } as React.CSSProperties}
    >
      <div className="art-board" data-tour="art-board">
        <ArtWorld t={t} view={view} />
        <ArtTopPills />
        {editing && <ArtTextEdits />}
        {selected && !editing && t < ART.started && <ArtFrameActions view={view} />}
        {selected && t >= ART.retypeClick && t < ART.editsSent && (
          <div className="art-hint">
            Click text to retype it · double-click anything to add it to the chat
          </div>
        )}
        <ArtDock zoom={view.z} />
      </div>
      {selected && <ArtInspector built={t >= ART.built} />}
      {dialog && <ArtBuildDialog />}
    </div>
  )
}
