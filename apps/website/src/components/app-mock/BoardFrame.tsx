import { FRAME_W, type StradaPageId } from '../../content/app-mock'
import { clickable } from './clickable'
import { StradaPage } from './strada/StradaPage'

/** One page on the Design board: its name above it, and when picked, the blue box, handles and size. */
export function BoardFrame({
  page,
  name,
  x,
  y,
  h,
  zoom,
  picked,
  onPick
}: {
  page: StradaPageId
  name: string
  x: number
  y: number
  h: number
  zoom: number
  picked: boolean
  onPick: () => void
}): React.JSX.Element {
  const px = (n: number): number => n / zoom
  const handle = 'absolute bg-white border-(--am-brand)'
  return (
    <div className="absolute" style={{ left: x, top: y, width: FRAME_W, height: h }}>
      <div
        className={`absolute left-0 truncate ${picked ? 'text-(--am-paper)' : 'text-(--am-muted)'}`}
        style={{ top: px(-22), fontSize: px(12), lineHeight: 1 }}
      >
        {name}
      </div>
      <div
        {...clickable(onPick, `Frame: ${name}`)}
        aria-pressed={picked}
        className="absolute inset-0 block cursor-default overflow-hidden bg-white text-left"
        style={{ boxShadow: `0 ${px(8)}px ${px(30)}px rgb(0 0 0 / 0.35)` }}
      >
        <div className="pointer-events-none" aria-hidden="true">
          <StradaPage page={page} />
        </div>
      </div>
      {picked && (
        <>
          <div className="pointer-events-none absolute border-(--am-brand)" style={{ inset: px(-1), borderWidth: px(1.5), borderStyle: 'solid' }} />
          {[
            [0, 0],
            [1, 0],
            [0, 1],
            [1, 1]
          ].map(([cx, cy]) => (
            <span
              key={`${cx}${cy}`}
              className={handle}
              style={{
                width: px(8),
                height: px(8),
                borderWidth: px(1.5),
                borderStyle: 'solid',
                left: cx ? FRAME_W - px(4) : px(-4),
                top: cy ? h - px(4) : px(-4)
              }}
            />
          ))}
          <span
            className="absolute -translate-x-1/2 rounded-[4px] bg-(--am-brand) whitespace-nowrap text-white"
            style={{ left: FRAME_W / 2, top: h + px(8), fontSize: px(11), padding: `${px(2)}px ${px(6)}px` }}
          >
            {FRAME_W} × {h}
          </span>
        </>
      )}
    </div>
  )
}
