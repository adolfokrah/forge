import { MAX_ATTACHMENTS } from '@shared/constants'
import { DialogHead } from '@renderer/components/dialog/DialogHead'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogFooter } from '@renderer/components/ui/dialog'
import { Input } from '@renderer/components/ui/input'
import { Spinner } from '@renderer/components/ui/spinner'
import { cn } from '@renderer/lib/cn'
import {
  BODY,
  CARD,
  ERROR,
  FOOTER,
  INPUT,
  INPUT_SM,
  PRIMARY,
  SECONDARY
} from '@renderer/lib/dialog-classes'
import { COMPUTER } from '@renderer/lib/osWords'
import { useFigmaFile } from '../hooks/useFigmaFile'
import { useScreenPicker } from '../hooks/useScreenPicker'
import { useFigmaThumbnails } from '../hooks/useFigmaThumbnails'
import { useFigmaAttach } from '../hooks/useFigmaAttach'
import { FigmaKindTabs } from './FigmaKindTabs'
import { FigmaScreenCard } from './FigmaScreenCard'

/** The dialog for picking which screens of one .fig file to build. */
export function FigmaScreenPicker({
  scope,
  path
}: {
  scope: string
  path: string
}): React.JSX.Element {
  const { file, error } = useFigmaFile(path)
  const { query, setQuery, tab, setKind, counts, shown, ids, picked, toggle } =
    useScreenPicker(file)
  const thumbs = useFigmaThumbnails(path, ids)
  const { close, attach } = useFigmaAttach(scope, path)

  return (
    <Dialog open onOpenChange={(open) => !open && close()}>
      <DialogContent showCloseButton={false} className={cn(CARD, 'sm:max-w-[880px]')}>
        <DialogHead
          title={file ? file.name : 'Figma design'}
          subtitle={
            file
              ? `Pick the screens to build (up to ${MAX_ATTACHMENTS}). Forge gives the AI their layout, text, colours, fonts, images and icons.`
              : undefined
          }
        />
        {!file && !error && (
          <p className={cn(BODY, 'flex items-center gap-2')}>
            <Spinner className="size-3.5" /> Reading the design… (the first time, Forge also sets up
            its Figma reader)
          </p>
        )}
        {error && <p className={ERROR}>{error}</p>}
        {file && (
          <>
            <Input
              autoFocus
              aria-label="Search screens"
              className={cn(INPUT, INPUT_SM)}
              placeholder={`Search ${file.screens.length} screens`}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {!query && (
              <FigmaKindTabs tab={tab} counts={counts} picked={picked.length} onPick={setKind} />
            )}
            <div className="grid max-h-[52vh] grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-2.5 overflow-auto p-0.5">
              {shown.slice(0, 60).map((s) => (
                <FigmaScreenCard
                  key={s.id}
                  screen={s}
                  thumb={thumbs[s.id]}
                  picked={picked.includes(s.id)}
                  onToggle={() => toggle(s.id)}
                />
              ))}
            </div>
            {shown.length > 60 && (
              <small className="text-[12px] text-text-faint">
                Showing 60 of {shown.length}. Search to find others.
              </small>
            )}
            {!shown.length && (
              <small className="text-[12px] text-text-faint">No screens match.</small>
            )}
          </>
        )}
        <DialogFooter className={FOOTER}>
          <span className="mr-auto flex items-center gap-1.5 text-[12px] text-text-muted">
            <Icon name="lock" className="size-3.5" />
            Read on this {COMPUTER}. Nothing is sent to Figma.
          </span>
          <DialogClose asChild>
            <Button variant="outline" size="sm" className={SECONDARY}>
              Cancel
            </Button>
          </DialogClose>
          <Button
            size="sm"
            className={PRIMARY}
            disabled={!picked.length}
            onClick={() => attach(file, picked, thumbs)}
          >
            Attach {picked.length > 1 ? `${picked.length} screens` : 'screen'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
