import type { BoardFrameData } from '../../content/app-mock'
import { StradaPage } from './strada/StradaPage'
import { StradaSheet } from './strada/StradaSheet'
import { StradaStyle } from './strada/StradaStyle'

const PURPLE = '#9747ff'

/** What's drawn inside a frame. */
function Body({ body }: { body: BoardFrameData['body'] }): React.JSX.Element {
  if (body === 'style') return <StradaStyle />
  if (body.startsWith('cmp-')) return <StradaSheet body={body} />
  return <StradaPage page={body as 'home' | 'shop' | 'product' | 'bag'} />
}

/**
 * One frame on the Design board, drawn like the app's: its name above it, a thin line around
 * pages (purple for Site style, dashed purple for component sheets), and when picked the blue
 * edge, corner handles and its size underneath.
 */
export function BoardFrame({
  frame,
  zoom,
  picked,
  onPick
}: {
  frame: BoardFrameData
  zoom: number
  picked: boolean
  onPick: () => void
}): React.JSX.Element {
  const { name, kind, x, y, w, h } = frame
  const px = (n: number): number => n / zoom
  const edge =
    kind === 'page'
      ? `${px(1)}px solid ${picked ? 'transparent' : 'rgb(255 255 255 / 0.08)'}`
      : `${px(kind === 'style' ? 2 : 1.5)}px ${kind === 'style' ? 'solid' : 'dashed'} ${PURPLE}`
  return (
    <div className="absolute" style={{ left: x, top: y, width: w, height: h }}>
      <div
        className={`absolute left-0 truncate ${kind !== 'page' ? 'text-[#b58cff]' : picked ? 'text-(--am-paper)' : 'text-(--am-muted)'}`}
        style={{ top: px(-22), fontSize: px(12), lineHeight: 1 }}
      >
        {name}
      </div>
      <div
        className="absolute inset-0 overflow-hidden bg-white"
        style={{ outline: edge, boxShadow: `0 ${px(8)}px ${px(30)}px rgb(0 0 0 / 0.35)` }}
      >
        <div className="pointer-events-none" aria-hidden="true">
          <Body body={frame.body} />
        </div>
        {/* Picks the frame. Laid over the page, so its name isn't mixed with the page's text. */}
        <button
          type="button"
          aria-label={`Frame: ${name}`}
          aria-pressed={picked}
          onClick={onPick}
          className="absolute inset-0 cursor-default"
        />
      </div>
      {picked && (
        <>
          <div
            className="pointer-events-none absolute"
            style={{ inset: 0, outline: `${px(1.5)}px solid var(--am-brand)` }}
          />
          {[
            [0, 0],
            [1, 0],
            [0, 1],
            [1, 1]
          ].map(([cx, cy]) => (
            <span
              key={`${cx}${cy}`}
              className="absolute border-(--am-brand) bg-white"
              style={{
                width: px(8),
                height: px(8),
                borderWidth: px(1.5),
                borderStyle: 'solid',
                left: cx ? w - px(4) : px(-4),
                top: cy ? h - px(4) : px(-4)
              }}
            />
          ))}
          <span
            className="absolute -translate-x-1/2 rounded-[4px] bg-(--am-brand) whitespace-nowrap text-white"
            style={{
              left: w / 2,
              top: h + px(8),
              fontSize: px(11),
              padding: `${px(2)}px ${px(6)}px`
            }}
          >
            {w} × {h}
          </span>
        </>
      )}
    </div>
  )
}
