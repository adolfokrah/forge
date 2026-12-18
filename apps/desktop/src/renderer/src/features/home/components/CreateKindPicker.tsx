import { ToggleGroup, ToggleGroupItem } from '@renderer/components/ui/toggle-group'
import { CREATE_KINDS, type CreateKind } from '../lib/create-kinds'
import { CREATE_KIND_ICON } from '../lib/starter-icons'

/**
 * What to create, as a small tab docked on top of Home's prompt box (like the chat's queue):
 * a website or app, a video (Motion), or a mobile app (soon). The tab spans the box; the
 * choices sit on the left, the chosen one in white.
 */
export function CreateKindPicker({
  kind,
  onPick
}: {
  kind: CreateKind
  onPick: (kind: CreateKind) => void
}): React.JSX.Element {
  return (
    <ToggleGroup
      type="single"
      value={kind}
      onValueChange={(v) => v && onPick(v as CreateKind)}
      aria-label="What to create"
      className="mx-[10px] -mb-px flex w-[calc(100%-20px)] justify-start gap-0.5 rounded-t-[12px] rounded-b-none border border-b-0 border-line bg-ink-hover p-[5px]"
    >
      {CREATE_KINDS.map((k) => {
        const Glyph = CREATE_KIND_ICON[k.icon]
        return (
          <ToggleGroupItem
            key={k.id}
            value={k.id}
            disabled={k.comingSoon}
            aria-label={k.comingSoon ? `${k.title} (coming soon)` : k.title}
            title={k.comingSoon ? 'Coming soon' : k.detail}
            className="h-7 flex-none gap-1.5 rounded-[8px]! border-0 bg-transparent px-2 text-[13px] font-normal text-text-faint shadow-none hover:bg-transparent hover:text-paper data-[state=on]:bg-transparent data-[state=on]:text-paper disabled:opacity-100 disabled:text-text-dim"
          >
            <Glyph className="size-[14px]" />
            {k.title}
            {k.comingSoon && (
              <span className="rounded-full bg-ink-3 px-[6px] text-[10.5px] leading-[16px] font-medium text-text-muted">
                Soon
              </span>
            )}
          </ToggleGroupItem>
        )
      })}
    </ToggleGroup>
  )
}
