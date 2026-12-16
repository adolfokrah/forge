import { useShotScale } from '../../hooks/useShotScale'

/** A page, frame or video drawn `width` pixels wide and shrunk to fill a card's picture. */
export function DemoShot({
  width = 1280,
  children
}: {
  width?: number
  children: React.ReactNode
}): React.JSX.Element {
  const { boxRef, scale } = useShotScale(width)
  return (
    <span ref={boxRef} className="absolute inset-0 overflow-hidden">
      <span
        className="absolute top-0 left-0 block origin-top-left"
        style={{ width, transform: `scale(${scale})` }}
      >
        {children}
      </span>
    </span>
  )
}
