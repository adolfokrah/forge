import type { ArtifactFrame, Artifacts } from '@shared/models'
import { Button } from '@renderer/components/ui/button'
import { Separator } from '@renderer/components/ui/separator'
import { cn } from '@renderer/lib/cn'
import { Rocket, UploadSimple as Upload } from '@phosphor-icons/react'
import { BAR_ACTION, BAR_DIVIDER, BAR_PRIMARY, FLOAT_BAR } from '../lib/classes'
import { useFrameBarPlace } from '../hooks/useFrameBarPlace'
import type { View } from '../types'
import { frameKind } from '../lib/frame-look'
import { FrameMoreMenu } from './FrameMoreMenu'
import { FrameWidthMenu } from './FrameWidthMenu'

/**
 * The bar over the selected frame (frames: .seltool), centred above its name row: its name, its
 * width, phone and tablet versions, ask about it, and Build this (or Apply, for the Site style).
 */
export function FrameBar({
  selected,
  view,
  pages,
  page,
  styleChanges,
  hasVersions,
  applyStyle,
  openBuild,
  askAbout,
  makeSizes,
  setWidth,
  moveToPage,
  newPageFor,
  duplicate,
  remove,
  onVersions,
  onDetails
}: {
  selected: ArtifactFrame
  view: View
  pages: Artifacts['pages']
  page: string
  /** Style changes on the board that aren't on the site yet. */
  styleChanges: number
  hasVersions: boolean
  applyStyle: () => void
  openBuild: (ids: string[]) => Promise<void>
  askAbout: (f: ArtifactFrame) => void
  makeSizes: (f: ArtifactFrame) => void
  setWidth: (id: string, w: number) => void
  moveToPage: (ids: string[], to: string) => Promise<void>
  newPageFor: () => Promise<string | null>
  duplicate: (f: ArtifactFrame) => Promise<void>
  remove: (f: ArtifactFrame) => Promise<void>
  onVersions: () => void
  onDetails: () => void
}): React.JSX.Element {
  const kind = frameKind(selected)
  const { setBar, style: barStyle } = useFrameBarPlace(selected, view)
  const sketch = kind === 'page' || kind === 'phone'
  return (
    <div
      ref={setBar}
      data-testid="selection-bar"
      className={cn(
        FLOAT_BAR,
        'max-w-[calc(100%-16px)] -translate-x-1/2 [&>*:not(:first-child)]:shrink-0'
      )}
      style={barStyle}
      onMouseDown={(e) => e.stopPropagation()}
    >
      <span className="max-w-[220px] min-w-0 truncate font-medium">{selected.name}</span>
      <Separator orientation="vertical" className={BAR_DIVIDER} />
      {sketch && <FrameWidthMenu f={selected} onWidth={(w) => setWidth(selected.id, w)} />}
      {sketch && selected.size !== 'phone' && selected.size !== 'tablet' && (
        <Button
          variant="ghost"
          className={BAR_ACTION}
          title="Make phone and tablet versions"
          onClick={() => makeSizes(selected)}
        >
          Phone &amp; tablet
        </Button>
      )}
      <Button
        variant="ghost"
        className={BAR_ACTION}
        title="Ask about this frame in the chat"
        onClick={() => askAbout(selected)}
      >
        Ask about it
      </Button>
      {kind !== 'component' && <Separator orientation="vertical" className={BAR_DIVIDER} />}
      {/* The Site style frame isn't a page: it applies to the site instead of building. */}
      {kind === 'style' && (
        <Button className={BAR_PRIMARY} onClick={applyStyle}>
          <Upload />
          Apply to my site
          {styleChanges > 0 && (
            <span className="rounded-full bg-ink px-1.5 text-[11.5px] text-paper">
              {styleChanges}
            </span>
          )}
        </Button>
      )}
      {/* A component sheet has no Build: the Components button syncs with the site. */}
      {sketch && (
        <Button className={BAR_PRIMARY} onClick={() => void openBuild([selected.id])}>
          <Rocket />
          Build this
        </Button>
      )}
      <FrameMoreMenu
        selected={selected}
        pages={pages}
        page={page}
        hasVersions={hasVersions}
        moveToPage={moveToPage}
        newPageFor={newPageFor}
        duplicate={duplicate}
        remove={remove}
        onVersions={onVersions}
        onDetails={onDetails}
      />
    </div>
  )
}
