import { Button } from '@renderer/components/ui/button'
import { Icon } from '@renderer/components/ui/Icon'
import { useStarPrompt } from '../hooks/useStarPrompt'

/**
 * A small card at the chat's top right, once, after Forge first builds something: a GitHub
 * star helps more people find Forge.
 */
export function StarPrompt({ projectId }: { projectId: string }): React.JSX.Element | null {
  const { open, star, later } = useStarPrompt(projectId)
  if (!open) return null
  return (
    <div className="pointer-events-none relative z-20 h-0">
      <div
        role="dialog"
        aria-label="Star Forge on GitHub"
        className="pointer-events-auto absolute top-[8px] right-[12px] w-[300px] max-w-[calc(100%-24px)] rounded-xl border border-line bg-ink p-[14px] text-paper shadow-lg"
      >
        <div className="flex items-center gap-[8px] text-[14px] font-medium">
          <Icon name="github" size={16} />
          Like Forge so far?
        </div>
        <p className="mt-[6px] text-[13px] text-text-muted">
          A star on GitHub helps more people find Forge.
        </p>
        <div className="mt-[12px] flex justify-end gap-[8px]">
          <Button variant="ghost" size="sm" onClick={later}>
            Not now
          </Button>
          <Button size="sm" onClick={star}>
            <Icon name="star-full" size={14} weight="fill" />
            Star on GitHub
          </Button>
        </div>
      </div>
    </div>
  )
}
