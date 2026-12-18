import { Plugs } from '@phosphor-icons/react'
import type { AgentId } from '@shared/models'
import { Button } from '@renderer/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@renderer/components/ui/dropdown-menu'
import { useConnectProvider } from '../hooks/useConnectProvider'

/**
 * "Connect a provider", for an AI that reaches many (OpenCode): subscriptions people may
 * already pay for first, then pay-per-use API keys, then every other provider. The sign-in
 * itself is the AI's own, in a terminal; Forge never sees a key or a password.
 */
export function ConnectProviderMenu({
  agent,
  className
}: {
  agent: AgentId
  className?: string
}): React.JSX.Element | null {
  const { groups, waiting, command, connect } = useConnectProvider(agent)
  if (!groups) return null
  return (
    <span className="flex flex-col items-end gap-1">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="sm" className={className} disabled={waiting}>
            <Plugs className="size-3.5" />
            {waiting ? 'Connecting…' : 'Connect a provider'}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-72">
          <DropdownMenuLabel>Use a subscription</DropdownMenuLabel>
          <DropdownMenuGroup>
            {groups.plans.map((p) => (
              <DropdownMenuItem key={p.id} onSelect={() => connect(p.id)}>
                <span className="flex-1">{p.label}</span>
                {p.note && <small className="text-text-faint">{p.note}</small>}
              </DropdownMenuItem>
            ))}
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuLabel>Pay per use (API key)</DropdownMenuLabel>
          <DropdownMenuGroup>
            {groups.keys.map((p) => (
              <DropdownMenuItem key={p.id} onSelect={() => connect(p.id)}>
                <span className="flex-1">{p.label}</span>
                {p.note && <small className="text-text-faint">{p.note}</small>}
              </DropdownMenuItem>
            ))}
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => connect('other')}>Another provider…</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {command && (
        <small className="max-w-72 text-right text-[12px] text-text-faint">
          Run this in a terminal: <code className="font-mono">{command}</code>
        </small>
      )}
    </span>
  )
}
