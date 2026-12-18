import { Check } from '@phosphor-icons/react'
import { DialogHead } from '@renderer/components/dialog/DialogHead'
import { Button } from '@renderer/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogFooter } from '@renderer/components/ui/dialog'
import { Input } from '@renderer/components/ui/input'
import { Label } from '@renderer/components/ui/label'
import { Spinner } from '@renderer/components/ui/spinner'
import { Textarea } from '@renderer/components/ui/textarea'
import { Item, ItemGroup } from '@renderer/components/ui/item'
import { cn } from '@renderer/lib/cn'
import {
  CARD,
  ERROR,
  FOOTER,
  INPUT,
  LABEL,
  LIST,
  LIST_ROW,
  PRIMARY,
  ROW_NOTE,
  SECONDARY,
  TEXTAREA,
  WARN
} from '@renderer/lib/dialog-classes'
import { timeAgo } from '@renderer/lib/format'
import { useReviewRequest } from '../hooks/useReviewRequest'
import { reviewStateLabel } from '../lib/review-state'

/** Sends the newest versions to GitHub as a pull request, and lists earlier reviews. */
export function ReviewDialog({
  projectId,
  onClose
}: {
  projectId: string
  onClose: () => void
}): React.JSX.Element {
  const { title, setTitle, note, setNote, busy, drafting, error, done, list, sendIt, openUrl } =
    useReviewRequest(projectId)

  return (
    <Dialog open onOpenChange={(open) => !open && !busy && onClose()}>
      <DialogContent showCloseButton={false} className={cn(CARD, 'sm:max-w-[540px]')}>
        <DialogHead
          title="Ask for a review"
          subtitle="Start a new review or see earlier ones."
          closeDisabled={busy}
        />
        {done ? (
          <div className={WARN}>
            <Check aria-hidden className="size-[14px] text-brand" weight="bold" />
            <div>
              Sent. Your teammate can review it on GitHub.{' '}
              <Button
                variant="link"
                className="h-auto p-0 text-[13.5px] font-normal text-paper"
                onClick={() => void openUrl(done.url)}
              >
                Open review #{done.number}
              </Button>
            </div>
          </div>
        ) : (
          <>
            <div>
              <Label htmlFor="review-title" className={LABEL}>
                Title
              </Label>
              <Input
                id="review-title"
                autoFocus
                className={INPUT}
                value={title}
                placeholder={
                  drafting ? 'Writing a title from your changes…' : 'New pricing section'
                }
                disabled={busy}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="review-note" className={LABEL}>
                Note for the reviewer (optional)
              </Label>
              <Textarea
                id="review-note"
                className={TEXTAREA}
                placeholder={drafting ? 'Describing your changes…' : undefined}
                value={note}
                disabled={busy}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>
          </>
        )}
        {error && <p className={ERROR}>{error}</p>}
        {list.length > 0 && (
          <div>
            <Label className={LABEL}>Earlier reviews</Label>
            <ItemGroup className={LIST}>
              {list.slice(0, 5).map((r) => (
                <Item
                  key={r.number}
                  asChild
                  className={cn(LIST_ROW, 'w-full text-left hover:bg-ink-3')}
                >
                  <button
                    type="button"
                    title={`Open #${r.number} on GitHub`}
                    onClick={() => void openUrl(r.url)}
                  >
                    <span className="min-w-0 flex-1 truncate">{r.title}</span>
                    <small className={ROW_NOTE}>
                      {reviewStateLabel(r.state)} · {timeAgo(r.updatedAt)}
                    </small>
                  </button>
                </Item>
              ))}
            </ItemGroup>
          </div>
        )}
        <DialogFooter className={FOOTER}>
          <DialogClose asChild>
            <Button variant="outline" size="sm" className={SECONDARY} disabled={busy}>
              {done ? 'Done' : 'Cancel'}
            </Button>
          </DialogClose>
          {!done && (
            <Button
              size="sm"
              className={PRIMARY}
              disabled={busy || !title.trim()}
              onClick={() => void sendIt()}
            >
              {(busy || drafting) && <Spinner className="size-3.5" />}
              Ask for a review
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
