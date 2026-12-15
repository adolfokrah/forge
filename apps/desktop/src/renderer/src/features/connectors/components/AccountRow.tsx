import type { ConnectorInfo } from '@shared/models'
import { Button } from '@renderer/components/ui/button'
import { Input } from '@renderer/components/ui/input'
import { Label } from '@renderer/components/ui/label'
import { cn } from '@renderer/lib/cn'
import { INPUT, INPUT_SM, LABEL, NOTE } from '@renderer/lib/dialog-classes'
import { COMPUTER } from '@renderer/lib/osWords'
import type { useConnectorSetup } from '../hooks/useConnectorSetup'
import { INLINE_LINK, SETUP_ROW } from '../lib/classes'
import { SetupDoneRow } from './SetupDoneRow'

/** The connector's account key: connected (with Disconnect), or the field to paste it. */
export function AccountRow({
  c,
  setup
}: {
  c: ConnectorInfo
  setup: ReturnType<typeof useConnectorSetup>
}): React.JSX.Element | null {
  const { token, setToken, busy, pasteInstead, saveAccount, openLink } = setup
  if (
    !c.account ||
    (c.oauth && c.accountConnected) ||
    (c.siteKeySecret && !c.accountConnected && !pasteInstead)
  )
    return null
  if (c.accountConnected)
    return (
      <SetupDoneRow
        action="Disconnect"
        actionTitle={`Disconnects ${c.name} from every project on this ${COMPUTER}`}
        onAction={() => void saveAccount(null)}
      >
        {c.name} account connected
        <span className="text-text-faint"> · shared by all your projects</span>
      </SetupDoneRow>
    )
  const account = c.account
  return (
    <form
      className={cn(SETUP_ROW, 'items-stretch gap-0')}
      onSubmit={(e) => {
        e.preventDefault()
        void saveAccount(token)
      }}
    >
      <Label htmlFor={`acc-${c.id}`} className={LABEL}>
        {account.label}
      </Label>
      <div className="flex gap-2">
        <Input
          id={`acc-${c.id}`}
          type="password"
          autoComplete="off"
          className={cn(INPUT, INPUT_SM, 'h-8 flex-1')}
          placeholder={account.placeholder}
          value={token}
          onChange={(e) => setToken(e.target.value)}
        />
        <Button type="submit" size="sm" disabled={busy || token.trim().length < 8}>
          Connect
        </Button>
      </div>
      <small className={NOTE}>
        {account.help}{' '}
        <Button
          type="button"
          variant="link"
          className={cn(INLINE_LINK, 'text-[11.5px]')}
          onClick={() => void openLink(c.id, account.url)}
        >
          Get a key
        </Button>
      </small>
    </form>
  )
}
