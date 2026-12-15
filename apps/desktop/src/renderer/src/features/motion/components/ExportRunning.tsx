import { Progress } from '@renderer/components/ui/progress'

/** While the video renders: how far along it is. */
export function ExportRunning({ percent }: { percent: number }): React.JSX.Element {
  return (
    <div className="flex flex-col gap-2 p-[14px]" role="status">
      <div className="flex items-baseline justify-between text-[13.5px]">
        <span className="text-paper">Rendering your video…</span>
        <span className="font-mono text-[12.5px] text-text-muted">{percent}%</span>
      </div>
      <Progress value={percent} className="h-1.5" />
      <p className="text-[12.5px] text-text-faint">You can keep working; it finishes on its own.</p>
    </div>
  )
}
