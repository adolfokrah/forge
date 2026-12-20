import { useShotScale } from '@renderer/features/tour/hooks/useShotScale'
import type { SlideId } from '../lib/releases'
import { SlideArt } from './SlideArt'

/** What the pictures are drawn for; the stage shrinks them to fit smaller windows. */
const DRAWN_WIDTH = 816
const DRAWN_HEIGHT = 510
/** Room the dialog's title, steps, footer and padding take, so the whole dialog fits the window. */
const CHROME = 270

/** The slide's picture in a 16:10 box that never makes the dialog taller than the window. */
export function SlideStage({ id }: { id: SlideId }): React.JSX.Element {
  const { boxRef, scale } = useShotScale(DRAWN_WIDTH)
  return (
    <div
      className="mx-auto w-full"
      style={{ maxWidth: `max(280px, calc((100vh - ${CHROME}px) * 1.6))` }}
    >
      <span
        ref={boxRef}
        aria-hidden
        data-testid="whatsnew-stage"
        className="relative block aspect-[16/10] w-full overflow-hidden rounded-[12px] border border-line bg-ink"
      >
        <span
          className="absolute top-0 left-0 block origin-top-left"
          style={{
            width: DRAWN_WIDTH,
            height: DRAWN_HEIGHT,
            transform: `scale(${scale})`
          }}
        >
          <SlideArt id={id} />
        </span>
      </span>
    </div>
  )
}
