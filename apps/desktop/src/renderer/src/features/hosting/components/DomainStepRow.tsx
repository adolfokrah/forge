import { Icon } from '@renderer/components/ui/Icon'
import { Badge } from '@renderer/components/ui/badge'
import { cn } from '@renderer/lib/cn'
import type { DomainStep } from '../lib/domain-steps'

/** One numbered step (frames: .stp): a 22px circle (✓ when done) and its words. */
export function DomainStepRow({ step, n }: { step: DomainStep; n: number }): React.JSX.Element {
  return (
    <div className="flex gap-3">
      <Badge
        variant={step.state === 'todo' ? 'outline' : 'default'}
        className={cn(
          'size-[22px] flex-none rounded-full p-0 text-[12px] font-semibold',
          step.state === 'done' && 'bg-brand text-on-brand',
          step.state === 'todo' && 'text-text-muted'
        )}
      >
        {step.state === 'done' ? <Icon name="check" className="size-3" /> : n}
      </Badge>
      <div className="min-w-0">
        <b className={cn('block font-medium', step.state === 'done' && 'text-text-muted')}>
          {step.title}
        </b>
        <small className="text-[13px] leading-[1.5] text-text-faint">{step.detail}</small>
      </div>
    </div>
  )
}
