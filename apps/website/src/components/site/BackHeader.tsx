/** The plain top bar of text pages: the Forge mark and a link back home. */
export function BackHeader(): React.JSX.Element {
  return (
    <header className="sticky top-0 z-20 border-b border-line/60 bg-ink/85 px-5 backdrop-blur sm:px-8">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between">
        <a href="/" className="flex items-center gap-2.5" aria-label="forgeAi home">
          <img src="/logo.webp" alt="" width={24} height={24} className="size-6" />
          <span className="text-[17px] font-semibold tracking-tight">forgeAi</span>
        </a>
        <a href="/" className="text-sm text-muted transition-colors hover:text-paper">
          ← Back to forgeAi
        </a>
      </nav>
    </header>
  )
}
