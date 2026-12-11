/** Headline words sharpen out of a blur one after another (CSS only, so it runs before hydration). */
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
          className="blur-in inline-block"
          style={{ '--d': `${start + i * step}ms` } as React.CSSProperties}
        >
          {w}
          {i < all.length - 1 ? ' ' : ''}
        </span>
      ))}
    </>
  )
}
