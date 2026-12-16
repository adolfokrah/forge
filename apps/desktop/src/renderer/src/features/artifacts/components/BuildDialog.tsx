import type { ReactNode } from 'react'
import type { ArtifactComponent, ArtifactFrame } from '@shared/models'
import { DialogHead } from '@renderer/components/dialog/DialogHead'
import { Button } from '@renderer/components/ui/button'
import { Checkbox } from '@renderer/components/ui/checkbox'
import { Dialog, DialogClose, DialogContent, DialogFooter } from '@renderer/components/ui/dialog'
import { Label } from '@renderer/components/ui/label'
import { Textarea } from '@renderer/components/ui/textarea'
import { Item, ItemGroup } from '@renderer/components/ui/item'
import { cn } from '@renderer/lib/cn'
import {
  CARD,
  CHECK,
  ERROR,
  FOOTER,
  LABEL,
  LIST,
  LIST_ROW,
  PRIMARY,
  ROW_NOTE,
  SECONDARY,
  TEXTAREA
} from '@renderer/lib/dialog-classes'
import { useBuildDialog } from '../hooks/useBuildDialog'
import { BuildAsPicker } from './BuildAsPicker'
import { KIND } from '../lib/constants'

/** A row of "What the AI gets": ticked and fixed, unless it can be switched (`onChange`). */
function Row(p: {
  title: ReactNode
  note?: ReactNode
  checked?: boolean
  onChange?: (on: boolean) => void
}): React.JSX.Element {
  return (
    <Item asChild className={cn(LIST_ROW, p.onChange && 'cursor-pointer')}>
      <label>
        <Checkbox
          className={CHECK}
          checked={p.checked ?? true}
          disabled={!p.onChange}
          onCheckedChange={(on) => p.onChange?.(on === true)}
        />
        <span className="min-w-0 flex-1">
          {p.title}
          {p.note && <small className={ROW_NOTE}>{p.note}</small>}
        </span>
      </label>
    </Item>
  )
}

/** Build this: what the AI gets (the frames, the ones that go with them, their notes) and what it's asked. */
export function BuildDialog({
  projectId,
  ids,
  image,
  frames,
  onClose,
  onStarted,
  styleChanges,
  components
}: {
  projectId: string
  ids: string[]
  image: Uint8Array | null
  frames: ArtifactFrame[]
  /** Not used any more (the dialog no longer shows the frame). */
  base?: string
  onClose: () => void
  onStarted: (ids: string[], withStyle: boolean) => void
  /** Style changes on the board that aren't on the site yet. */
  styleChanges: number
  /** The board's components (the ones these frames use are sent too). */
  components: ArtifactComponent[]
}): React.JSX.Element {
  const {
    chosen,
    linked,
    used,
    subtitle,
    ask,
    setAsk,
    as,
    setAs,
    choices,
    withStyle,
    setWithStyle,
    busy,
    error,
    notes,
    start
  } = useBuildDialog({ projectId, ids, image, frames, onStarted, styleChanges, components })

  return (
    <Dialog open onOpenChange={(open) => !open && !busy && onClose()}>
      <DialogContent showCloseButton={false} className={cn(CARD, 'sm:max-w-[560px]')}>
        <DialogHead title="Build this" subtitle={subtitle} closeDisabled={busy} />
        {choices.length > 1 && (
          <BuildAsPicker as={as} choices={choices} disabled={busy} onPick={setAs} />
        )}
        <div>
          <Label className={LABEL}>What the AI gets</Label>
          <ItemGroup className={cn(LIST, 'max-h-[260px] overflow-y-auto')}>
            {chosen.length === 1 ? (
              <Row title="The frame itself" />
            ) : (
              chosen.map((f) => <Row key={f.id} title={f.name} note="The frame itself" />)
            )}
            {linked.map((f) =>
              f.size === 'phone' ? (
                <Row key={f.id} title="The phone version" note="Goes with it" />
              ) : (
                <Row key={f.id} title={f.name} note="Goes with it" />
              )
            )}
            {used.map((c) => (
              <Row
                key={c.name}
                title={c.title}
                note={
                  as === 'video'
                    ? 'Component, as the frame shows it'
                    : c.source
                      ? `Component, built as your site’s ${c.source.split('/').pop()}`
                      : 'Component, added once and reused'
                }
              />
            ))}
            {notes.map((n) => (
              <Row key={n.id} title={n.text} note={`${KIND[n.kind].label} on ${n.frame}`} />
            ))}
            {styleChanges > 0 && as !== 'video' && (
              <Row
                title="Your new colours, fonts and sizes"
                note="Your new colours, fonts and sizes go on every page, not just this one."
                checked={withStyle}
                onChange={setWithStyle}
              />
            )}
          </ItemGroup>
        </div>
        <div>
          <Label htmlFor="build-ask" className={LABEL}>
            What should the AI do with it?
          </Label>
          <Textarea
            id="build-ask"
            className={TEXTAREA}
            value={ask}
            disabled={busy}
            onChange={(e) => setAsk(e.target.value)}
          />
        </div>
        {styleChanges > 0 && !withStyle && as === 'site' && (
          <p className="m-0 text-[12.5px] leading-[1.6] text-text-faint">
            This page is built with your site’s current look, so it matches the rest. Your style
            changes stay on the board until you apply them.
          </p>
        )}
        {error && <p className={ERROR}>{error}</p>}
        <DialogFooter className={FOOTER}>
          <DialogClose asChild>
            <Button variant="outline" size="sm" className={SECONDARY} disabled={busy}>
              Cancel
            </Button>
          </DialogClose>
          <Button
            size="sm"
            className={PRIMARY}
            disabled={busy || !ask.trim()}
            onClick={() => void start()}
          >
            {busy ? 'Starting…' : 'Start building'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
