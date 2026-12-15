import type { Project } from '@shared/models'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from '@renderer/components/ui/alert-dialog'
import { Spinner } from '@renderer/components/ui/spinner'
import { BODY, CARD, ERROR, FOOTER, TITLE } from '@renderer/lib/dialog-classes'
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
  return (
    <AlertDialog open onOpenChange={(open) => !open && !busy && onClose()}>
      {/* Opened from inside a row: clicks here mustn't reach it through the portal. */}
      <AlertDialogContent className={CARD} onClick={(e) => e.stopPropagation()}>
        <AlertDialogHeader>
          <AlertDialogTitle className={TITLE}>
            {kind === 'trash'
              ? `Move “${project.name}” to the ${TRASH}?`
              : `Remove “${project.name}”?`}
          </AlertDialogTitle>
        </AlertDialogHeader>
        <AlertDialogDescription className={BODY}>
          {kind === 'trash'
            ? `Its folder, files and saved versions go to the ${TRASH}, and its chats are deleted from Forge. Until you empty the ${TRASH}, you can put the folder back and open it again from Home.`
            : `It disappears from Forge and its chats are deleted. The folder and its files stay on your ${COMPUTER}, so you can open it again later with “Open from this ${COMPUTER}…”.`}
        </AlertDialogDescription>
        {error && <p className={ERROR}>{error}</p>}
        <AlertDialogFooter className={FOOTER}>
          <AlertDialogCancel disabled={busy}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            disabled={busy}
            onClick={(e) => {
              // Stays open until it's done, so a failure can say why.
              e.preventDefault()
              run()
            }}
          >
            {busy && <Spinner className="size-3.5" />}
            {kind === 'trash' ? `Move to ${TRASH}` : 'Remove'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
