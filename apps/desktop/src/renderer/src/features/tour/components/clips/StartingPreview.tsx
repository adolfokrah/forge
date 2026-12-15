import { CircleNotch as LoaderCircle } from '@phosphor-icons/react'

/** The site tab while the live preview starts. */
export function StartingPreview(): React.JSX.Element {
  return (
    <div
      className="mx-2 mb-2 grid min-h-0 flex-1 place-items-center rounded-[10px] border border-line bg-ink text-text-faint"
      data-tour="preview"
    >
      <span className="flex items-center gap-2">
        <LoaderCircle className="size-4 animate-spin" /> Starting the live preview…
      </span>
    </div>
  )
}
