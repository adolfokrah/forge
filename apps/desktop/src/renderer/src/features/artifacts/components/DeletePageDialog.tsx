import type { Artifacts } from '@shared/models'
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

/** Deleting a page that has frames: say what goes with it, and how to keep them. */
export function DeletePageDialog({
  page,
  onCancel,
  onDelete
}: {
  page: Artifacts['pages'][number] | null
  onCancel: () => void
  onDelete: (id: string) => void
}): React.JSX.Element | null {
  if (!page) return null
  const one = page.count === 1
  return (
    <AlertDialog open onOpenChange={(open) => !open && onCancel()}>
      <AlertDialogContent className={CARD}>
        <AlertDialogHeader>
          <AlertDialogTitle className={TITLE}>Delete “{page.name}”?</AlertDialogTitle>
        </AlertDialogHeader>
        <AlertDialogDescription className={BODY}>
          {one
            ? 'This page has 1 frame. It’s deleted with it. To keep it, move it to another page first.'
            : `This page has ${page.count} frames. They’re deleted with it. To keep them, move them to another page first.`}
        </AlertDialogDescription>
        <AlertDialogFooter className={FOOTER}>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={() => onDelete(page.id)}>Delete page</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
