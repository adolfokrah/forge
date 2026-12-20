import { FRAME_W, type StradaPageId } from '../../content/app-mock'
import { useWindowScale } from '../../hooks/useWindowScale'
import { StradaPage } from './strada/StradaPage'

/** A Strada page drawn 1280 wide and shrunk to fill its box's whole width, cut to `height` px. */
export function FrameShot({ page, height }: { page: StradaPageId; height: number }): React.JSX.Element {
  const fit = useWindowScale<HTMLDivElement>(FRAME_W, false)
  return (
    <div ref={fit.ref} className="relative w-full overflow-hidden bg-white" style={{ height }}>
      <div
        className="pointer-events-none absolute top-0 left-0 origin-top-left"
        style={{ width: FRAME_W, transform: `scale(${fit.scale})` }}
        aria-hidden="true"
      >
        <StradaPage page={page} />
      </div>
    </div>
  )
}
