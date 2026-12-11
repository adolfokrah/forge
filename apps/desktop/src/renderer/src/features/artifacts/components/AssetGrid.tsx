/* ---------- images frames can use ---------- */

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
    <div>
      <div className="section-label">Images</div>
      <div className="art-assets">
        {assets.slice(0, 60).map((a) => (
          <button
            key={a.path}
            type="button"
            title={a.path}
            draggable
            onDragStart={(e) => {
              e.dataTransfer.setData('application/x-forge-asset', JSON.stringify(a))
              e.dataTransfer.effectAllowed = 'copy'
            }}
            onClick={() => onPick?.(a)}
          >
            {/\.(mp4|webm)$/i.test(a.path) ? (
              <video src={`${base}/${a.url}`} muted preload="metadata" />
            ) : (
              <img src={`${base}/${a.url}`} alt="" loading="lazy" />
            )}
          </button>
        ))}
      </div>
      <div className="muted small">{hint}</div>
    </div>
  )
}
