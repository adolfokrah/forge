import type { ToolStatus } from '@shared/models'
import { Button } from '@renderer/components/ui/WorkbenchButton'
import { SetupProgressNote } from '@renderer/components/SetupProgressNote'
import { useInstallProgress } from '../hooks/useInstallProgress'
import { TOOL_COPY, isInstalling, toolDetail } from '../lib/onboarding'
import { CheckStateIcon } from './CheckStateIcon'

/** One build tool (Git or Node.js) on the Welcome page, with its install button. */
export function ToolRow({ tool }: { tool: ToolStatus }): React.JSX.Element {
  const { progress, install } = useInstallProgress()
  const p = progress[tool.id]
  const busy = isInstalling(p)
  const copy = TOOL_COPY[tool.id]
  return (
    <div className="check-item">
      <CheckStateIcon ok={tool.ok} busy={busy} missing={!tool.installed} />
      <div>
        <div className="name">{copy.name}</div>
        <div className="detail">{toolDetail(tool)}</div>
        <SetupProgressNote p={p} />
      </div>
      {tool.ok ? (
        <span />
      ) : (
        <Button variant="secondary" disabled={busy} onClick={() => void install(tool.id)}>
          {copy.button}
        </Button>
      )}
    </div>
  )
}
