import { Lock, MagnifyingGlass as Search } from '@phosphor-icons/react'
import { MAX_ATTACHMENTS } from '@shared/constants'
import { DialogHead } from '@renderer/components/dialog/DialogHead'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter
} from '@renderer/components/ui/dialog'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@renderer/components/ui/input-group'
import { Spinner } from '@renderer/components/ui/spinner'
import { ERROR, FOOTER, PRIMARY, SECONDARY } from '@renderer/lib/dialog-classes'
import { COMPUTER } from '@renderer/lib/osWords'
import { cn } from '@renderer/lib/cn'
import { useFigmaFile } from '../hooks/useFigmaFile'
import { useScreenPicker } from '../hooks/useScreenPicker'
import { useFigmaThumbnails } from '../hooks/useFigmaThumbnails'
import { useFigmaAttach } from '../hooks/useFigmaAttach'
import { FigmaKindTabs } from './FigmaKindTabs'
import { FigmaScreenCard } from './FigmaScreenCard'

/** The dialog for picking which screens of one .fig file to build (frame dlg-figma). */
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
      <DialogContent showCloseButton={false} className="gap-0 sm:max-w-[760px]">
        <DialogHead
          title={file ? file.name : 'Figma design'}
          icon={
            <span className="grid size-[30px] shrink-0 place-items-center rounded-[8px] border border-line bg-ink-3">
              <Icon name="symbol-color" className="size-4" />
            </span>
          }
        />
        <DialogDescription className="my-[12px] text-[14px] leading-[1.5] text-text-muted">
          {file
            ? `Pick the screens to build (up to ${MAX_ATTACHMENTS}). Forge gives the AI their layout, text, colours, fonts, images and icons.`
            : 'Reading the design… (the first time, Forge also sets up its Figma reader)'}
        </DialogDescription>
        {!file && !error && <Spinner className="size-3.5 text-text-faint" />}
        {error && <p className={ERROR}>{error}</p>}
        {file && (
          <>
            <InputGroup className="h-[34px] rounded-[8px] border-text-faint bg-ink shadow-none dark:bg-ink has-[[data-slot=input-group-control]:focus-visible]:border-text-faint has-[[data-slot=input-group-control]:focus-visible]:ring-[3px] has-[[data-slot=input-group-control]:focus-visible]:ring-brand/20">
              <InputGroupAddon className="pl-[12px] text-text-faint">
                <Search className="size-[14px]" />
              </InputGroupAddon>
              <InputGroupInput
                autoFocus
                aria-label="Search screens"
                placeholder={`Search ${file.screens.length} screens`}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="h-full pl-[8px] text-[14px] placeholder:text-text-faint"
              />
            </InputGroup>
            {query ? (
              <div className="h-[12px]" />
            ) : (
              <FigmaKindTabs tab={tab} counts={counts} picked={picked.length} onPick={setKind} />
            )}
            <div className="grid max-h-[52vh] grid-cols-4 gap-[12px] overflow-auto p-[3px]">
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
              <small className="mt-[8px] text-[13px] text-text-faint">
                Showing 60 of {shown.length}. Search to find others.
              </small>
            )}
            {!shown.length && (
              <small className="text-[13px] text-text-faint">No screens match.</small>
            )}
          </>
        )}
        <DialogFooter className={cn(FOOTER, 'mt-[18px]')}>
          <span className="mr-auto flex items-center gap-[7px] text-[13px] text-text-faint">
            <Lock className="size-[13px]" />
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
