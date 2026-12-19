import { FRAME_W, type StradaPageId } from '../../content/app-mock'
import { StradaPage } from './strada/StradaPage'

/** A Strada page drawn 1280 wide and shrunk by `scale`, cut to `height` (in page pixels). */
export function FrameShot({
  page,
  scale,
  height
}: {
  page: StradaPageId
  scale: number
  height: number
}): React.JSX.Element {
  return (
    <div className="relative overflow-hidden bg-white" style={{ width: FRAME_W * scale, height: height * scale }}>
      <div
        className="pointer-events-none absolute top-0 left-0 origin-top-left"
        style={{ width: FRAME_W, transform: `scale(${scale})` }}
        aria-hidden="true"
      >
        <StradaPage page={page} />
      </div>
    </div>
  )
}
