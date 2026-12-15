import { cn } from '@renderer/lib/cn'
import { FLOAT_BAR } from '@renderer/features/artifacts/lib/classes'
import { ART, boardViewAt } from '../../lib/artifacts-scene'
import { ArtWorld } from './ArtWorld'
import { ArtFrameActions } from './ArtFrameActions'
import { ArtTextEdits } from './ArtTextEdits'
import { ArtTopPills } from './ArtTopPills'
import { ArtDock } from './ArtDock'
import { ArtInspector } from './ArtInspector'
import { ArtBuildDialog } from './ArtBuildDialog'

/** The Artifacts tab as the app lays it out: the board, its bars and dock, and the inspector. */
export function ArtBoardView({ t }: { t: number }): React.JSX.Element {
  const view = boardViewAt(t)
  const selected = t >= ART.selected
  const editing = t >= ART.editsBar && t < ART.editsSent
  const dialog = t >= ART.buildOpen && t < ART.started
  const bar = selected && !editing && t < ART.started

  return (
    <div className="relative flex min-h-0 flex-1">
      <div className="relative min-w-0 flex-1 overflow-hidden bg-ink" data-tour="art-board">
        <ArtWorld t={t} view={view} />
        <ArtTopPills />
        {editing && <ArtTextEdits />}
        {bar && <ArtFrameActions />}
        {selected && t >= ART.retypeClick && t < ART.editsSent && (
          <div
            className={cn(
              FLOAT_BAR,
              'left-1/2 -translate-x-1/2 py-[7px] pr-3 text-text-muted',
              bar ? 'bottom-[112px]' : 'bottom-[66px]'
            )}
          >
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
