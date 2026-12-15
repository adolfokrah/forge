import type { CustomMcp } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/button'
import { StatusDot } from './StatusDot'

/** A custom MCP server in the project's list: its address, tools, state, sign in and remove. */
export function CustomMcpRow({
  s,
  busy,
  onSignIn,
  onRemove
}: {
  s: CustomMcp
  busy: boolean
  onSignIn: () => void
  onRemove: () => void
}): React.JSX.Element {
  return (
    <div
      data-testid="mcp-row"
      className="flex items-center gap-[14px] border-t border-line px-[14px] py-[10px] first:border-t-0 hover:bg-ink-3"
      title={s.url}
    >
      <span className="grid size-8 flex-none place-items-center rounded-[8px] border border-line bg-ink-3 text-paper">
        <Icon name="plug" className="size-4" />
      </span>
      <span className="min-w-0 flex-1">
        <b className="block text-[13.5px] font-medium text-paper">{s.name}</b>
        <small className="block truncate text-[12px] leading-[1.45] text-text-faint">
          Your own tool · {new URL(s.url).host} · {s.tools.length}{' '}
          {s.tools.length === 1 ? 'tool' : 'tools'}
        </small>
      </span>
      <StatusDot
        tone={s.connected ? 'ok' : 'warn'}
        label={s.connected ? 'Connected' : 'Sign in again'}
      />
      {!s.connected && (
        <Button
          size="xs"
          className="h-[26px] rounded-[8px] px-3 text-[12px]"
          disabled={busy}
          onClick={onSignIn}
        >
          Sign in
        </Button>
      )}
      <Button
        variant="ghost"
        size="icon-xs"
        title="Remove"
        aria-label={`Remove ${s.name}`}
        disabled={busy}
        onClick={onRemove}
      >
        <Icon name="trash" />
      </Button>
    </div>
  )
}
