import { Button } from '@renderer/components/ui/button'
import { PANEL_LABEL, PANEL_NOTE } from '../lib/classes'

/** The site's images (and videos) as a grid: click one, or drag it onto a frame. */
export function AssetGrid({
  assets,
  base,
  hint,
  onPick
}: {
  assets: { path: string; url: string; frames: boolean }[]
  base: string
  hint: string
  onPick?: (a: { path: string; url: string }) => void
}): React.JSX.Element | null {
  if (!assets.length || !base) return null
  return (
    <div className="flex flex-col gap-1.5">
      <div className={PANEL_LABEL}>Images</div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(64px,1fr))] gap-1.5">
        {assets.slice(0, 60).map((a) => (
          <Button
            key={a.path}
            variant="outline"
            title={a.path}
            draggable
            className="aspect-square h-auto cursor-grab overflow-hidden rounded-[7px] bg-ink p-0 hover:border-text-faint hover:bg-ink"
            onDragStart={(e) => {
              e.dataTransfer.setData('application/x-forge-asset', JSON.stringify(a))
              e.dataTransfer.effectAllowed = 'copy'
            }}
            onClick={() => onPick?.(a)}
          >
            {/\.(mp4|webm)$/i.test(a.path) ? (
              <video
                src={`${base}/${a.url}`}
                muted
                preload="metadata"
                className="size-full object-cover"
              />
            ) : (
              <img
                src={`${base}/${a.url}`}
                alt=""
                loading="lazy"
                className="size-full object-cover"
              />
            )}
          </Button>
        ))}
      </div>
      <p className={PANEL_NOTE}>{hint}</p>
    </div>
  )
}
