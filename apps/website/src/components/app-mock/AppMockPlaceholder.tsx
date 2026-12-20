/**
 * The Forge window's empty frame, the same size as the window, shown until the window
 * loads so nothing below it moves (600px tall on phones, 1280x800 shrunk to fit above).
 */
export function AppMockPlaceholder(): React.JSX.Element {
  return (
    <div
      aria-hidden="true"
      className="am h-[600px] rounded-[14px] border border-[#2c2c30] bg-(--am-ink) shadow-[0_-1px_0_rgb(255_255_255/0.25),0_-30px_120px_-40px_rgb(255_255_255/0.25),0_40px_120px_-40px_#000] sm:aspect-[8/5] sm:h-auto"
    />
  )
}
