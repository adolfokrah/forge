import type { SetupStep } from '@shared/models'
import { FixWithForgeButton } from '@renderer/components/FixWithForgeButton'
import { useProjectSetup } from '../hooks/useProjectSetup'
import { SETUP_LABELS } from '../lib/constants'
import { TodoRow } from './TodoRow'

/** A new project's first steps, shown at the top of the chat until they're all done (like the to-do card). */
export function SetupCard({ projectId }: { projectId: string }): React.JSX.Element | null {
  const { setup, error, logs } = useProjectSetup(projectId)
  if (!setup || Object.values(setup).every((v) => v === 'done')) return null
  const steps = Object.keys(SETUP_LABELS) as SetupStep[]
  return (
    <div className="flex-none rounded-[10px] border border-line bg-ink-2 px-[10px] py-[8px] text-[12px]">
      <div className="mb-[4px] flex justify-between text-[11px] text-text-faint">
        <span>Setting up</span>
        <span>
          {steps.filter((s) => setup[s] === 'done').length} of {steps.length}
        </span>
      </div>
      {steps.map((step) => (
        <TodoRow
          key={step}
          text={SETUP_LABELS[step]}
          state={
            setup[step] === 'done'
              ? 'done'
              : setup[step] === 'running'
                ? 'now'
                : setup[step] === 'failed'
                  ? 'failed'
                  : 'pending'
          }
        />
      ))}
      {error && Object.values(setup).includes('failed') && (
        <div className="mt-[8px] flex flex-col items-start gap-[8px] text-text-muted">
          <span>{error}</span>
          <FixWithForgeButton projectId={projectId} problem={error} details={logs} />
        </div>
      )}
    </div>
  )
}
