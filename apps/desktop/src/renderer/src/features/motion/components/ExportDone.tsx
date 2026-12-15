import { CheckCircle, FilmSlate } from '@phosphor-icons/react'
import { Button } from '@renderer/components/ui/button'
import { FILE_MANAGER } from '@renderer/lib/osWords'

/** The finished MP4: a still of it, its file name, and where to find it. */
export function ExportDone({
  file,
  poster,
  onReveal,
  onAgain
}: {
  file: string
  poster: string | null | undefined
  onReveal: () => void
  onAgain: () => void
}): React.JSX.Element {
  return (
    <div className="flex flex-col gap-2.5 p-[12px]">
      <div className="relative grid aspect-video w-full place-items-center overflow-hidden rounded-[10px] border border-line bg-ink text-text-faint">
        {poster ? (
          <img src={poster} alt="" className="absolute inset-0 size-full object-cover" />
        ) : (
          <FilmSlate className="size-[22px]" />
        )}
      </div>
      <p className="flex items-center gap-1.5 text-[13.5px] text-paper">
        <CheckCircle weight="fill" className="size-4 text-brand" /> Your video is ready
      </p>
      <p className="-mt-1.5 truncate font-mono text-[12px] text-text-faint">
        {file.split('/').pop()}
      </p>
      <div className="flex gap-2">
        <Button className="h-8 flex-1 text-[13.5px]" onClick={onReveal}>
          Show in {FILE_MANAGER}
        </Button>
        <Button variant="outline" className="h-8 text-[13.5px]" onClick={onAgain}>
          Export again
        </Button>
      </div>
    </div>
  )
}
