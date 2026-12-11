/** One endlessly scrolling row of live example sites. Rendered twice so the loop has no seam. */
export function MarqueeRow({
  sites,
  reverse = false
}: {
  sites: (() => React.JSX.Element)[]
  reverse?: boolean
}): React.JSX.Element {
  return (
    <div className="marquee group">
      <div className={`marquee__track ${reverse ? 'marquee__track--reverse' : ''}`}>
        {[0, 1].map((copy) => (
          <ul key={copy} className="flex shrink-0 gap-3 pr-3" aria-hidden={copy === 1 || undefined}>
            {sites.map((Site, i) => (
              <li key={i} className="w-[340px] shrink-0 sm:w-[520px]">
                <Site />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  )
}
