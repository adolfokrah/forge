/** A few lines of code at the chosen size, as the Code tab shows them. */
export function CodePreview({ size }: { size: number }): React.JSX.Element {
  const n = 'inline-block w-9 pr-[14px] text-right text-text-dim select-none'
  return (
    <pre
      className="overflow-hidden rounded-[12px] border border-line bg-ink py-3 font-mono leading-[1.7] text-text-muted"
      style={{ fontSize: size }}
    >
      <div>
        <span className={n}>1</span>
        <span className="text-paper">export function</span> SiteNav() {'{'}
      </div>
      <div>
        <span className={n}>2</span>
        {'  '}
        <span className="text-paper">return</span> &lt;nav className=
        <span className="text-brand">&quot;site-nav&quot;</span>&gt;
      </div>
      <div>
        <span className={n}>3</span>
        {'    '}&lt;Logo /&gt;
      </div>
    </pre>
  )
}
