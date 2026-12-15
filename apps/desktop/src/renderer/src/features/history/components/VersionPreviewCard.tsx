import { Button } from '@renderer/components/ui/button'

/**
 * The box that opens an old version running on its own (frames split-history: .vprev): a
 * sketch of a page and "Preview this version".
 */
export function VersionPreviewCard({ onPreview }: { onPreview: () => void }): React.JSX.Element {
  return (
    <div className="relative mt-3 mb-[14px] grid h-[130px] place-items-center overflow-hidden rounded-[10px] border border-line bg-ink-2">
      <div
        aria-hidden
        className="w-[70%] [&>div]:mx-auto [&>div]:mb-[6px] [&>div]:rounded-[3px] [&>div]:bg-ink-3"
      >
        <div className="mb-[14px]! h-[6px] w-full" />
        <div className="h-[10px] w-1/2 bg-paper/60!" />
        <div className="mb-3! h-[10px] w-[34%] bg-paper/60!" />
        <div className="h-[5px] w-[60%]" />
        <div className="h-[5px] w-[60%]" />
        <div className="h-[5px] w-[40%]" />
      </div>
      <Button
        variant="secondary"
        size="xs"
        className="absolute right-[10px] bottom-[10px] h-auto rounded-full border border-line px-[10px] py-1 text-[11.5px] font-normal"
        onClick={onPreview}
      >
        Preview this version
      </Button>
    </div>
  )
}
