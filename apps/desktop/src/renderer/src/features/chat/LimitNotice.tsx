import { Button } from '@renderer/components/ui/button'
import { Progress } from '@renderer/components/ui/progress'
import { AGENT_TILE } from '@renderer/features/setup/lib/tiles'
import { whenText } from '@renderer/lib/format'
import type { ModelOption } from '@shared/models'
import { usePlanLimit } from './hooks/usePlanLimit'
import { CARD_BUTTON, CARD_BUTTON_PRIMARY } from './lib/classes'
import { NAME } from './lib/constants'

/**
 * Tells people before they hit a wall (frame chat-notices, .lim): a warning near the plan
 * limit, and a clear notice when it is used up, with a model on another plan to switch to,
 * so an empty reply never looks like a broken app.
 */
export function LimitNotice({ model }: { model: ModelOption | null }): React.JSX.Element | null {
  const { u, w, target, switchTo, waiting, wait } = usePlanLimit(model)

  if (!model) return null
  const name = NAME[model.agent]

  if (u?.blocked && !waiting) {
    return (
      <div
        role="alert"
        className="flex flex-none gap-[10px] rounded-[12px] border border-[color-mix(in_srgb,var(--paper)_30%,transparent)] bg-ink-3 px-[12px] py-[11px] text-[13.5px] leading-[1.5] text-paper"
      >
        <img src={AGENT_TILE[model.agent]} alt="" className="size-5 flex-none rounded-[5px]" />
        <div className="min-w-0 flex-1">
          You&apos;ve used up your {name} plan for now. It resets{' '}
          {u.blockedUntil ? `at ${whenText(u.blockedUntil)}` : 'soon'}.
          {target ? ` Pick ${NAME[target.agent]} below to keep going.` : ''}
          <div className="mt-[9px] flex flex-wrap gap-[6px]">
            {target && (
              <Button className={CARD_BUTTON_PRIMARY} onClick={switchTo}>
                <img
                  src={AGENT_TILE[target.agent]}
                  alt=""
                  className="mr-[2px] size-[14px] rounded-[3px]"
                />
                Switch to {NAME[target.agent]}
              </Button>
            )}
            <Button variant="ghost" className={CARD_BUTTON} onClick={wait}>
              Wait for {name}
            </Button>
          </div>
        </div>
      </div>
    )
  }
  if (w && w.usedPercent >= 80) {
    return (
      <div
        role="status"
        className="flex flex-none gap-[10px] rounded-[12px] border border-line bg-ink-2 px-[12px] py-[11px] text-[13.5px] leading-[1.5] text-text-muted"
      >
        <img src={AGENT_TILE[model.agent]} alt="" className="size-5 flex-none rounded-[5px]" />
        <div className="min-w-0 flex-1">
          You&apos;ve used {Math.round(w.usedPercent)}% of your {name} {w.label.toLowerCase()}.
          {w.resetsAt ? ` It resets at ${whenText(w.resetsAt)}.` : ''}
          <Progress value={w.usedPercent} className="mt-[7px] h-1 rounded-[2px] bg-ink" />
        </div>
      </div>
    )
  }
  return null
}
