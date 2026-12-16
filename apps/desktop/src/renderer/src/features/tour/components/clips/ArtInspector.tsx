import { Monitor } from '@phosphor-icons/react'
import { Button } from '@renderer/components/ui/button'
import { PanelHeader } from '@renderer/features/artifacts/components/PanelHeader'
import { PANEL_LABEL, PANEL_NOTE } from '@renderer/features/artifacts/lib/classes'
import { NOOP } from '../../lib/noop'

/** The inspector for the selected frame, with Build this into my site. */
export function ArtInspector({
  built,
  name = 'Hero · Bold'
}: {
  built: boolean
  name?: string
}): React.JSX.Element {
  return (
    <aside className="flex w-[230px] flex-none flex-col gap-3 overflow-hidden border-l border-line bg-ink-2 px-3 py-3 text-paper">
      <PanelHeader icon={<Monitor />} title={name} onClose={NOOP} />
      <div className="text-[13px] leading-[1.5] text-text-muted">
        Desktop · Hero
        <br />
        {built ? 'Built into your site.' : 'Not on your site yet.'}
      </div>
      <div>
        <div className={PANEL_LABEL}>Notes for the AI</div>
        <p className={PANEL_NOTE}>None yet. Pick the note tool in the dock to pin one.</p>
      </div>
      <Button size="sm" tabIndex={-1}>
        Build this into my site
      </Button>
      <p className={PANEL_NOTE}>
        Frames are quick sketches. Building turns one into real pages in your project and saves a
        version you can undo.
      </p>
    </aside>
  )
}
