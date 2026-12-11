import type { SetupStep } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { useProjectSetup } from '../hooks/useProjectSetup'
import { SETUP_LABELS } from '../lib/constants'
import { StateIcon } from './StateIcon'

/** A new project's first steps, shown at the top of the chat until they're all done. */
export function SetupCard({ projectId }: { projectId: string }): React.JSX.Element | null {
  const { setup } = useProjectSetup(projectId)
  if (!setup || Object.values(setup).every((v) => v === 'done')) return null
  return (
    <div className="msg">
      <div className="msg-head">
        <span className="avatar agent">
          <Icon name="tools" size={12} />
        </span>
        Forge
      </div>
      <div className="msg-body">
        <div className="setup-list">
          {(Object.keys(SETUP_LABELS) as SetupStep[]).map((step) => (
            <div key={step} className={setup[step] === 'done' ? 'done' : ''}>
              <StateIcon state={setup[step]} />
              {SETUP_LABELS[step]}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
