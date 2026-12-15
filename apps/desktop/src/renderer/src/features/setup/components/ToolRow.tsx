import type { ToolStatus } from '@shared/models'
import { Button } from '@renderer/components/ui/button'
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle
} from '@renderer/components/ui/item'
import { cn } from '@renderer/lib/cn'
import { useInstallProgress } from '../hooks/useInstallProgress'
import { DETAIL, NAME, ROW, TILE } from '../lib/classes'
import { TOOL_COPY, isInstalling, toolDetail } from '../lib/setup-copy'
import { TOOL_LOGO } from '../lib/tiles'
import { SetupProgressBar } from './SetupProgressBar'
import { StateDot } from './StateDot'

/** One build tool (Git or Node.js) on the Setup page, with its install button. */
export function ToolRow({ tool }: { tool: ToolStatus }): React.JSX.Element {
  const { progress, install } = useInstallProgress()
  const p = progress[tool.id]
  const busy = isInstalling(p)
  const copy = TOOL_COPY[tool.id]
  return (
    <Item className={ROW}>
      <StateDot state={busy ? 'busy' : tool.ok ? 'ok' : 'missing'} />
      <ItemMedia className={cn(TILE, 'grid place-items-center border border-line bg-ink-3')}>
        <img src={TOOL_LOGO[tool.id]} alt="" className="size-[18px]" />
      </ItemMedia>
      <ItemContent className="min-w-0 gap-0">
        <ItemTitle className={NAME}>{copy.name}</ItemTitle>
        {/* Installed but not usable (too old) reads as a warning. */}
        <ItemDescription className={cn(DETAIL, tool.installed && !tool.ok && 'text-paper')}>
          {toolDetail(tool)}
        </ItemDescription>
        <SetupProgressBar p={p} />
      </ItemContent>
      {!tool.ok && (
        <ItemActions>
          <Button variant="outline" size="sm" disabled={busy} onClick={() => void install(tool.id)}>
            {busy ? 'Installing…' : copy.button}
          </Button>
        </ItemActions>
      )}
    </Item>
  )
}
