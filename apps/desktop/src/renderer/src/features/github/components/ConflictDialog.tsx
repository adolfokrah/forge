import type { SyncResult } from '@shared/models'
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from '@renderer/components/ui/alert-dialog'
import { Button } from '@renderer/components/ui/button'
import { Spinner } from '@renderer/components/ui/spinner'
import { Item, ItemGroup } from '@renderer/components/ui/item'
import { cn } from '@renderer/lib/cn'
import {
  BODY,
  CARD,
  ERROR,
  FOOTER,
  LIST,
  LIST_ROW,
  MONO,
  PRIMARY,
  ROW_NOTE,
  SECONDARY,
  TITLE,
  WARN
} from '@renderer/lib/dialog-classes'
import { useConflictResolution } from '../hooks/useConflictResolution'

/** Someone changed the same parts on GitHub: keep this version or let the AI combine both. */
export function ConflictDialog({
  projectId,
  files,
  onClose
}: {
  projectId: string
  files: string[]
  onClose: (result?: SyncResult) => void
}): React.JSX.Element {
  const { busy, error, keepMine, letAi } = useConflictResolution(projectId, onClose)

  return (
    // Escape is "not now": the project stays as it was until the next sync.
    <AlertDialog open onOpenChange={(open) => !open && !busy && onClose()}>
      <AlertDialogContent className={cn(CARD, 'sm:max-w-[520px]')}>
        <AlertDialogHeader>
          <AlertDialogTitle className={TITLE}>Changes on both sides</AlertDialogTitle>
        </AlertDialogHeader>
        <AlertDialogDescription className={BODY}>
          Someone changed the same parts on GitHub that changed here. Nothing has been lost; your
          project is exactly as it was.
        </AlertDialogDescription>
        <ItemGroup className={LIST}>
          {files.slice(0, 6).map((f) => (
            <Item key={f} className={LIST_ROW}>
              <span className={cn(MONO, 'min-w-0 flex-1 truncate')} title={f}>
                {f}
              </span>
              <small className={ROW_NOTE}>here and on GitHub</small>
            </Item>
          ))}
        </ItemGroup>
        <div className={WARN}>
          <span aria-hidden>✦</span>
          <div>
            The AI can combine both: it keeps your changes and theirs, and Forge finishes the sync
            when it’s done.
          </div>
        </div>
        {error && <p className={ERROR}>{error}</p>}
        <AlertDialogFooter className={FOOTER}>
          <Button
            variant="outline"
            size="sm"
            className={SECONDARY}
            disabled={!!busy}
            onClick={() => void keepMine()}
          >
            {busy === 'mine' && <Spinner className="size-3.5" />}
            Keep my version
          </Button>
          <Button size="sm" className={PRIMARY} disabled={!!busy} onClick={() => void letAi()}>
            {busy === 'ai' && <Spinner className="size-3.5" />}
            Let the AI combine both
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
