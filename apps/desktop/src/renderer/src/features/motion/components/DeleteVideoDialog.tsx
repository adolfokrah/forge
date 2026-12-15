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
import { BODY, CARD, FOOTER, TITLE } from '@renderer/lib/dialog-classes'
import { TRASH } from '@renderer/lib/osWords'

/** Deleting a video: it goes to the Trash with its renders, so it can be brought back. */
export function DeleteVideoDialog({
  name,
  onCancel,
  onDelete
}: {
  name: string
  onCancel: () => void
  onDelete: () => void
}): React.JSX.Element {
  return (
    <AlertDialog open onOpenChange={(open) => !open && onCancel()}>
      <AlertDialogContent className={CARD}>
        <AlertDialogHeader>
          <AlertDialogTitle className={TITLE}>Delete “{name}”?</AlertDialogTitle>
        </AlertDialogHeader>
        <AlertDialogDescription className={BODY}>
          The video and its exported files move to the {TRASH}. You can bring them back from there.
        </AlertDialogDescription>
        <AlertDialogFooter className={FOOTER}>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={onDelete}>Delete video</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
