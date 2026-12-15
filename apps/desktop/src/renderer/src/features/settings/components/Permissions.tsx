import type { PermissionLevel } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/WorkbenchButton'
import { cn } from '@renderer/lib/cn'
import { COMPUTER } from '@renderer/lib/osWords'
import { LEVELS } from '../levels'
import { usePermissions } from '../hooks/usePermissions'

/** Permissions: how much the AI asks before it acts, with a warning before skipping them all. */
export function Permissions({
  projectId,
  initial
}: {
  projectId: string
  initial: PermissionLevel
}): React.JSX.Element {
  const { level, confirming, setConfirming, save } = usePermissions(projectId, initial)
  return (
    <div className="set-section">
      <h3>Permissions</h3>
      <p className="desc">
        How much the AI asks before it acts. Applies to every AI model right away.
      </p>
      <div className="perm-options" role="radiogroup" aria-label="Permissions">
        {LEVELS.map((l) => (
          <label
            key={l.id}
            className={cn('radio-card', level === l.id && 'on', l.id === 'skip' && 'danger')}
          >
            <input
              type="radio"
              name="permissions"
              checked={level === l.id}
              onChange={() => (l.id === 'skip' ? setConfirming(true) : void save(l.id))}
            />
            <Icon name={l.icon} className={l.id === 'skip' ? 'warn' : undefined} />
            <span>
              {l.label}
              <small>{l.hint}</small>
            </span>
          </label>
        ))}
      </div>
      {confirming && (
        <div className="callout danger-callout">
          <Icon name="warning" className="warn" />
          <div>
            <strong>Skip all permissions?</strong> The AI will run commands, install things and
            change files anywhere on this {COMPUTER} without asking. A mistake can delete work
            outside this project.
            <div className="set-actions">
              <Button variant="secondary" onClick={() => setConfirming(false)}>
                Keep asking
              </Button>
              <Button className="danger" onClick={() => void save('skip')}>
                Skip permissions
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
