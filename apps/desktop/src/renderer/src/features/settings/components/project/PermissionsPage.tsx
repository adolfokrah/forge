import type { PermissionLevel } from '@shared/models'
import { RadioGroup } from '@renderer/components/ui/radio-group'
import { LEVELS } from '../../lib/levels'
import { usePermissions } from '../../hooks/usePermissions'
import { Hint } from '../layout/Hint'
import { PageHeader } from '../layout/PageHeader'
import { PermissionCard } from './PermissionCard'
import { SkipConfirm } from './SkipConfirm'

/** Permissions: how much the AI does in this project before asking, confirmed before skipping all. */
export function PermissionsPage({
  projectId,
  projectName,
  initial
}: {
  projectId: string
  projectName: string
  initial: PermissionLevel
}): React.JSX.Element {
  const { level, confirming, setConfirming, choose, save } = usePermissions(projectId, initial)
  return (
    <>
      <PageHeader title="Permissions">
        What the AI can do in {projectName} without asking you first.
      </PageHeader>
      <RadioGroup
        aria-label="Permissions"
        className="gap-2"
        value={level}
        onValueChange={(v) => choose(v as PermissionLevel)}
      >
        {LEVELS.map((l) => (
          <PermissionCard key={l.id} id={l.id} label={l.label} hint={l.hint} icon={l.icon} />
        ))}
      </RadioGroup>
      <Hint>This applies to this project only. It works for every AI right away.</Hint>
      <SkipConfirm
        open={confirming}
        onKeep={() => setConfirming(false)}
        onSkip={() => void save('skip')}
      />
    </>
  )
}
