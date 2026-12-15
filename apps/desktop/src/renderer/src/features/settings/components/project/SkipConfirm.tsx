import { Button } from '@renderer/components/ui/button'
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from '@renderer/components/ui/alert-dialog'
import { COMPUTER } from '@renderer/lib/osWords'

/** Asked before skipping all permissions: what that lets the AI do. */
export function SkipConfirm({
  open,
  onKeep,
  onSkip
}: {
  open: boolean
  onKeep: () => void
  onSkip: () => void
}): React.JSX.Element {
  return (
    <AlertDialog open={open} onOpenChange={(o) => !o && onKeep()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Skip all permissions?</AlertDialogTitle>
          <AlertDialogDescription>
            The AI will run commands, install things and change files anywhere on this {COMPUTER}{' '}
            without asking. A mistake can delete work outside this project.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <Button variant="outline" size="sm" onClick={onKeep}>
            Keep asking
          </Button>
          <Button variant="destructive" size="sm" onClick={onSkip}>
            Skip permissions
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
