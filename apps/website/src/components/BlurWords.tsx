/**
 * Headline words sharpen out of a blur one after another (CSS only, no JavaScript). They
 * start faint rather than invisible, so the headline counts as painted straight away.
 */
export function BlurWords({
  text,
  start = 80,
  step = 70
}: {
  text: string
  start?: number
  step?: number
}): React.JSX.Element {
  return (
    <>
      {text.split(' ').map((w, i, all) => (
        <span
          key={i}
          className="blur-in blur-in--soft inline-block"
          style={{ '--d': `${start + i * step}ms` } as React.CSSProperties}
        >
          {w}
          {i < all.length - 1 ? ' ' : ''}
        </span>
      ))}
    </>
  )
}
