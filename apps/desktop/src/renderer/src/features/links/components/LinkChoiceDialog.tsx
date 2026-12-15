import { createPortal } from 'react-dom'
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from '@renderer/components/ui/alert-dialog'
import { Button } from '@renderer/components/ui/button'
import { Checkbox } from '@renderer/components/ui/checkbox'
import { Label } from '@renderer/components/ui/label'
import { Item, ItemGroup } from '@renderer/components/ui/item'
import { cn } from '@renderer/lib/cn'
import {
  CARD,
  CHECK,
  FOOTER,
  LIST,
  LIST_ROW,
  MONO,
  PRIMARY,
  SECONDARY,
  TITLE
} from '@renderer/lib/dialog-classes'
import { useLinkChoice } from '../hooks/useLinkChoice'

/** "Open this link in Forge's browser or yours?", when a web link is clicked in Forge. */
export function LinkChoiceDialog(): React.JSX.Element | null {
  const { url, note, remember, setRemember, open, cancel } = useLinkChoice()
  if (!url)
    return note
      ? createPortal(
          <div
            role="status"
            className="fixed bottom-9 left-1/2 z-[60] -translate-x-1/2 rounded-[8px] border border-line bg-ink-2 px-3 py-2 text-[12px] text-paper shadow-(--shadow-pop)"
          >
            {note}
          </div>,
          document.body
        )
      : null
  return (
    <AlertDialog open onOpenChange={(o) => !o && cancel()}>
      <AlertDialogContent className={CARD}>
        <AlertDialogHeader>
          <AlertDialogTitle className={TITLE}>
            Open this link in Forge’s browser or yours?
          </AlertDialogTitle>
        </AlertDialogHeader>
        <AlertDialogDescription asChild>
          <ItemGroup className={LIST}>
            <Item className={LIST_ROW}>
              <span className={cn(MONO, 'max-h-16 overflow-auto break-all')} title={url}>
                {url}
              </span>
            </Item>
          </ItemGroup>
        </AlertDialogDescription>
        <Label className="gap-2 text-[12px] leading-[1.6] font-normal text-text-muted">
          <Checkbox
            className={CHECK}
            checked={remember}
            onCheckedChange={(on) => setRemember(on === true)}
          />
          Remember for this site
        </Label>
        <AlertDialogFooter className={FOOTER}>
          <Button
            variant="outline"
            size="sm"
            className={SECONDARY}
            onClick={() => open('external')}
          >
            Your browser
          </Button>
          <Button size="sm" className={PRIMARY} autoFocus onClick={() => open('forge')}>
            Forge’s browser
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
