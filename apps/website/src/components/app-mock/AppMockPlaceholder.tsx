/**
 * The Forge window's empty frame, the same size as the window, shown until the window
 * loads so nothing below it moves. It follows the window's own rule (useWindowScale):
 * 750px tall (1000 at 75%) in a box under 640px wide, 1680x1000 shrunk to fit from 640px up. The rule
 * is on the box's width, not the screen's, so it's a container query.
 */
export function AppMockPlaceholder(): React.JSX.Element {
  return (
    // The same box as the window's own on phones (AppMock), so swapping them moves nothing.
    <div className="@container max-sm:-mx-5 max-sm:-my-10 max-sm:px-5 max-sm:py-10">
      <div
        aria-hidden="true"
        className="am h-[750px] rounded-[14px] border border-[#2c2c30] bg-(--am-ink) shadow-[0_-1px_0_rgb(255_255_255/0.25),0_-30px_120px_-40px_rgb(255_255_255/0.25),0_40px_120px_-40px_#000] @min-[640px]:aspect-[1680/1000] @min-[640px]:h-auto"
      />
    </div>
  )
}
