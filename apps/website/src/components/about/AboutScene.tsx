/**
 * Beside the story of why Forge exists: what it means in one picture, built in HTML. A request
 * in the chat, the code it changed and the page it made, stacked like the app keeps them.
 */
export function AboutScene(): React.JSX.Element {
  return (
    <div
      role="img"
      aria-label="A request in Forge's chat, the code it changed and the bakery page it made, side by side"
      className="relative size-full overflow-hidden bg-[radial-gradient(120%_80%_at_20%_0%,#1d1d1d_0%,#0f0f0f_55%,#0a0a0a_100%)]"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-[0.35] [background-image:radial-gradient(#2a2a2a_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,#000,transparent_85%)]"
      />

      <div className="absolute top-[9%] right-[8%] left-[8%] flex justify-end">
        <p className="max-w-[300px] rounded-2xl rounded-br-md border border-line bg-ink-3 px-4 py-3 text-[14px] leading-snug text-paper shadow-[0_20px_40px_-24px_#000]">
          Add our opening hours under the address, and say we bake at 5.
        </p>
      </div>

      <div className="absolute top-[27%] left-[8%] sm:top-[31%] w-[74%] max-w-[380px] overflow-hidden rounded-xl border border-line bg-ink-2 shadow-[0_24px_60px_-28px_#000]">
        <div className="flex items-center justify-between border-b border-line px-4 py-2.5 text-[12px] text-faint">
          <span>src/routes/index.tsx</span>
          <span>
            <span className="text-[#4cc38a]">+3</span> <span className="text-[#ef6b5e]">−1</span>
          </span>
        </div>
        <pre className="overflow-hidden px-4 py-3 font-mono text-[12px] leading-[1.75] text-muted">
          <span className="block">{'<p>14 Rue des Fours</p>'}</span>
          <span className="block bg-[#ef6b5e]/10 text-[#ef8a80]">{'- <p>Call for hours</p>'}</span>
          <span className="block bg-[#4cc38a]/10 text-[#7ad6a8]">
            {'+ <p>Tue–Sun, 7:00–15:00</p>'}
          </span>
          <span className="block bg-[#4cc38a]/10 text-[#7ad6a8]">
            {'+ <p>Baked at 5am, daily</p>'}
          </span>
        </pre>
      </div>

      <div className="absolute right-[8%] bottom-[5%] w-[58%] max-w-[300px] sm:bottom-[8%] overflow-hidden rounded-xl border border-black/10 bg-[#f6f1e8] text-[#2a2119] shadow-[0_30px_70px_-30px_#000]">
        <div className="flex items-center justify-between border-b border-black/10 px-4 py-2 text-[11px]">
          <span className="font-medium tracking-[0.16em] uppercase">Levain</span>
          <span className="text-[#2a2119]/60">Visit us</span>
        </div>
        <div className="px-4 pt-3 pb-4 sm:pt-4 sm:pb-5">
          <p className="text-[22px] leading-none font-light tracking-[-0.03em] sm:text-[26px]">
            Come by early.
          </p>
          <p className="mt-2.5 text-[12px] leading-relaxed text-[#2a2119]/70">14 Rue des Fours</p>
          <p className="text-[12px] leading-relaxed">Tue–Sun, 7:00–15:00</p>
          <p className="text-[12px] leading-relaxed text-[#2a2119]/70">Baked at 5am, daily</p>
        </div>
      </div>
    </div>
  )
}
