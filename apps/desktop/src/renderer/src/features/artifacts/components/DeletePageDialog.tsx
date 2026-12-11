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
  const what = page.count === 1 ? 'frame' : `${page.count} frames`
  return (
    <AlertDialog open onOpenChange={(open) => !open && onCancel()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete “{page.name}”?</AlertDialogTitle>
          <AlertDialogDescription>
            Its {what} and their notes are deleted with it. To keep them, move them to another page
            first: select them, then Move to, or ⌘X and ⌘V.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction className="danger" onClick={() => onDelete(page.id)}>
            Delete page and {what}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
