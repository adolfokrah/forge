import { DialogHead } from '@renderer/components/dialog/DialogHead'
import { Button } from '@renderer/components/ui/button'
import { Dialog, DialogContent, DialogFooter } from '@renderer/components/ui/dialog'
import { Input } from '@renderer/components/ui/input'
import { cn } from '@renderer/lib/cn'
import { CARD, FOOTER, INPUT, PRIMARY, SECONDARY } from '@renderer/lib/dialog-classes'
import { useNameField } from '../hooks/useNameField'

/** Renaming a video: its name changes, its folder stays. */
export function RenameVideoDialog({
  name: current,
  onCancel,
  onRename
}: {
  name: string
  onCancel: () => void
  onRename: (name: string) => void
}): React.JSX.Element {
  const { name, setName, canSave } = useNameField(current)
  return (
    <Dialog open onOpenChange={(open) => !open && onCancel()}>
      <DialogContent showCloseButton={false} className={cn(CARD, 'sm:max-w-[420px]')}>
        <form
          className="contents"
          onSubmit={(e) => {
            e.preventDefault()
            if (canSave) onRename(name)
          }}
        >
          <DialogHead title="Rename video" />
          <Input
            autoFocus
            aria-label="Video name"
            className={INPUT}
            value={name}
            maxLength={80}
            onChange={(e) => setName(e.target.value)}
          />
          <DialogFooter className={FOOTER}>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className={SECONDARY}
              onClick={onCancel}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm" className={PRIMARY} disabled={!canSave}>
              Rename
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
