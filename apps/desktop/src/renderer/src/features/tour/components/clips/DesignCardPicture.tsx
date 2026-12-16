import { DESIGN_CARD_SCALE, FRAME_W } from '../../lib/artifacts-scene'
import { BoldFrame } from './BoldFrame'

/**
 * The design card's picture, cropped like the app's: the frame drawn at its own width,
 * scaled to the card's 520px picture, its top 200px showing, on white.
 */
export function DesignCardPicture({ t }: { t: number }): React.JSX.Element {
  return (
    <div
      className="tour-frame-body pointer-events-none absolute top-0 left-0 origin-top-left bg-white"
      style={{
        width: FRAME_W,
        height: 200 / DESIGN_CARD_SCALE,
        transform: `scale(${DESIGN_CARD_SCALE})`
      }}
    >
      <BoldFrame t={t} />
    </div>
  )
}
