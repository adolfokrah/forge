/** What you see is what you publish: the big three-line statement. */
export function Statement(): React.JSX.Element {
  return (
    <section className="px-5 pt-36 sm:px-8 sm:pt-48">
      <div className="mx-auto max-w-6xl">
        <p data-reveal className="text-[13px] text-faint">
          What you see is what you publish
        </p>
        <h2 className="mt-5 text-5xl leading-[1] font-light tracking-[-0.045em] sm:text-7xl lg:text-[112px]">
          <span data-reveal className="block">
            Your idea.
          </span>
          <span
            data-reveal
            style={{ '--d': '140ms' } as React.CSSProperties}
            className="block text-muted"
          >
            Real code.
          </span>
          <span
            data-reveal
            style={{ '--d': '280ms' } as React.CSSProperties}
            className="block text-faint"
          >
            On your computer.
          </span>
        </h2>
        <p
          data-reveal
          style={{ '--d': '400ms' } as React.CSSProperties}
          className="mt-10 max-w-[48ch] text-lg leading-relaxed text-muted text-pretty"
        >
          There’s no mockup to hand over and rebuild later. What you see in ForgeAi is what goes live,
          and it’s yours to keep.
        </p>
      </div>
    </section>
  )
}
