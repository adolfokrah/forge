import { PencilSimple } from '@phosphor-icons/react'

const FILES: [string, number, number][] = [
  ['src/routes/index.tsx', 42, 3],
  ['src/components/SaleBanner.tsx', 38, 0]
]

/** A count of lines added and taken away, green and red like the app's. */
function Diff({ add, del }: { add: number; del: number }): React.JSX.Element {
  return (
    <span className="ml-auto flex gap-[7px] font-mono text-[12.5px]">
      <span className="text-[#3fb950]">+{add}</span>
      {del > 0 && <span className="text-[#f85149]">−{del}</span>}
    </span>
  )
}

/** The reply's "Edited 2 files" box: the total, then each file with its own counts. */
export function EditedFiles(): React.JSX.Element {
  return (
    <div className="overflow-hidden rounded-[12px] border border-(--am-line-strong) bg-(--am-ink-2)">
      <div className="flex items-center gap-[9px] px-[10px] py-[8px] text-[14px]">
        <PencilSimple className="size-[14px] text-(--am-muted)" />
        Edited 2 files
        <Diff add={80} del={3} />
      </div>
      {FILES.map(([file, add, del]) => (
        <div
          key={file}
          className="flex items-center border-t border-(--am-line-strong) py-[7px] pr-[10px] pl-[29px] font-mono text-[12.5px] text-(--am-muted)"
        >
          {file}
          <Diff add={add} del={del} />
        </div>
      ))}
    </div>
  )
}
