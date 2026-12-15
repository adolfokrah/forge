import { createPortal } from 'react-dom'
import type { Project } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/WorkbenchButton'
import { useConfirmRemove } from '../hooks/useConfirmRemove'
import { COMPUTER, TRASH } from '../../../lib/osWords'

/** Asks before removing a project from Forge or moving its folder to the Trash. */
export function ConfirmDialog({
  project,
  kind,
  onClose
}: {
  project: Project
  kind: 'remove' | 'trash'
  onClose: () => void
}): React.JSX.Element {
  const { busy, error, run } = useConfirmRemove(project.id, kind, onClose)
  return createPortal(
    <div className="modal-overlay open" onClick={(e) => e.stopPropagation()}>
      <div className="modal" role="dialog" aria-labelledby="pm-t" style={{ width: 440 }}>
        <div className="modal-head">
          <Icon name={kind === 'trash' ? 'trash' : 'close'} size={20} />
          <h2 className="h2" id="pm-t">
            {kind === 'trash'
              ? `Move “${project.name}” to the Trash?`
              : `Remove “${project.name}”?`}
          </h2>
        </div>
        <div className="modal-body">
          <p style={{ margin: 0 }}>
            {kind === 'trash'
              ? `Its folder, files and saved versions go to the ${TRASH}, and its chats are deleted from Forge. Until you empty the ${TRASH}, you can put the folder back and open it again from Home.`
              : `It disappears from Forge and its chats are deleted. The folder and its files stay on your ${COMPUTER}, so you can open it again later with “Open from this ${COMPUTER}…”.`}
          </p>
          <p className="muted" style={{ margin: 0, fontSize: 12 }}>
            A copy saved on GitHub is not touched.
          </p>
          {error && <div className="msg-error">{error}</div>}
        </div>
        <div className="modal-foot">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button className="danger" disabled={busy} onClick={() => void run()}>
            {kind === 'trash' ? 'Move to Trash' : 'Remove'}
          </Button>
        </div>
      </div>
    </div>,
    document.body
  )
}
