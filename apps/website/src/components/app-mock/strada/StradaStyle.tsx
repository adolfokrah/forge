/** Strada's colours, as the Site style frame lists them. */
const COLOURS = [
  { name: 'Ink', value: '#0d0d0d' },
  { name: 'Soft', value: '#6c6c6c' },
  { name: 'Grey', value: '#f1f1ef' },
  { name: 'Paper', value: '#ffffff' },
  { name: 'Highlight', value: '#f2f58c' }
]

const TYPE = [
  { name: 'Display', size: 72, weight: 600, text: 'Redefining footwear' },
  { name: 'Heading', size: 40, weight: 600, text: 'The perfect pair' },
  { name: 'Body', size: 17, weight: 400, text: 'Light, springy, made to be worn every day.' },
  { name: 'Label', size: 12, weight: 600, text: 'FREE RETURNS WITHIN 30 DAYS' }
]

/** Strada's Site style frame: colours, type, shapes and spacing, like the app's style guide. */
export function StradaStyle(): React.JSX.Element {
  const label = 'w-[200px] shrink-0 text-[13px] font-semibold tracking-[0.04em] text-[#9747ff] uppercase'
  return (
    <div className="sd px-14 py-12">
      <div className="mb-10 flex items-baseline gap-4 text-[#9747ff]">
        <h1 style={{ fontSize: 28, letterSpacing: '-0.02em' }}>Site style</h1>
        <small className="font-mono text-[13px] opacity-75">Strada · style.css</small>
      </div>
      <section className="flex gap-12 border-t border-[#ececec] py-10">
        <span className={label}>Colour</span>
        <div className="grid flex-1 grid-cols-5 gap-5">
          {COLOURS.map((c) => (
            <div key={c.name}>
              <div className="h-[96px] rounded-[10px] border border-[#e4e4e4]" style={{ background: c.value }} />
              <b className="mt-2.5 block text-[15px] font-medium">{c.name}</b>
              <small className="font-mono text-[13px] text-[#6c6c6c]">{c.value}</small>
            </div>
          ))}
        </div>
      </section>
      <section className="flex gap-12 border-t border-[#ececec] py-10">
        <span className={label}>Type · Archivo</span>
        <div className="flex-1">
          {TYPE.map((t) => (
            <div key={t.name} className="flex items-baseline gap-6 border-b border-[#ececec] py-4 last:border-0">
              <small className="w-[120px] shrink-0 font-mono text-[13px] text-[#6c6c6c]">
                {t.name} · {t.size}
              </small>
              <span style={{ fontSize: t.size, fontWeight: t.weight, letterSpacing: t.size > 30 ? '-0.035em' : '0.02em', lineHeight: 1.05 }}>
                {t.text}
              </span>
            </div>
          ))}
        </div>
      </section>
      <section className="flex gap-12 border-t border-[#ececec] py-10">
        <span className={label}>Shape</span>
        <div className="flex flex-1 items-end gap-8">
          <span className="sd-btn">Shop now</span>
          <span className="sd-bag" style={{ padding: '10px 18px' }}>Bag 2</span>
          <div className="h-[96px] w-[140px] rounded-[24px] bg-[#f1f1ef]" />
          <small className="font-mono text-[13px] text-[#6c6c6c]">Buttons square · pills full · photos 24px</small>
        </div>
      </section>
      <section className="flex gap-12 border-t border-[#ececec] py-10">
        <span className={label}>Spacing</span>
        <div className="flex flex-1 items-end gap-4">
          {[4, 8, 12, 16, 24, 32, 48, 64].map((n) => (
            <div key={n} className="flex flex-col items-center gap-2">
              <span className="block bg-[#0d0d0d]" style={{ width: n, height: n }} />
              <small className="font-mono text-[12px] text-[#6c6c6c]">{n}</small>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
