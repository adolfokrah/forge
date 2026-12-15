import type { ConnectorInfo } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/button'
import { Spinner } from '@renderer/components/ui/spinner'
import { cn } from '@renderer/lib/cn'
import { NOTE } from '@renderer/lib/dialog-classes'
import { COMPUTER } from '@renderer/lib/osWords'
import type { useConnectorSetup } from '../hooks/useConnectorSetup'
import { INLINE_LINK, SETUP_ROW } from '../lib/classes'
import { SetupDoneRow } from './SetupDoneRow'

/** "Connect with <service>" in the browser, or who is connected with a way to sign out. */
export function SignInRow({
  c,
  setup
}: {
  c: ConnectorInfo
  setup: ReturnType<typeof useConnectorSetup>
}): React.JSX.Element {
  const { busy, signIn, pasteInstead, setPasteInstead } = setup
  return (
    <>
      {c.oauth && c.accountConnected && (
        <SetupDoneRow
          action="Disconnect"
          actionTitle={`Signs out of ${c.name} on this ${COMPUTER}`}
          onAction={() => void signIn(false)}
        >
          {c.oauthAccount ? `Connected as ${c.oauthAccount}` : `${c.name} connected`}
          <span className="text-text-faint"> · shared by all your projects</span>
        </SetupDoneRow>
      )}
      {c.oauth && !c.accountConnected && (
        <div className={SETUP_ROW}>
          <Button size="sm" onClick={() => void signIn(true)} disabled={busy}>
            {busy ? (
              <Spinner className="size-3.5" />
            ) : (
              <Icon name="link-external" className="size-3.5" />
            )}
            {busy ? 'Waiting for your browser…' : `Connect with ${c.name}`}
          </Button>
          <small className={NOTE}>
            Opens {c.name} in your browser. Approve Forge there and come back; Forge keeps the
            sign-in in your {COMPUTER === 'Mac' ? 'Keychain' : 'secure storage'}.
            {c.siteKeySecret
              ? ' Forge also makes your site its own key that can only send emails.'
              : c.account
                ? ' Or paste a key below.'
                : ''}
            {c.siteKeySecret && c.account && !pasteInstead && (
              <>
                {' '}
                <Button
                  variant="link"
                  className={cn(INLINE_LINK, 'text-[11.5px]')}
                  onClick={() => setPasteInstead(true)}
                >
                  Paste an API key instead
                </Button>
              </>
            )}
          </small>
        </div>
      )}
    </>
  )
}
