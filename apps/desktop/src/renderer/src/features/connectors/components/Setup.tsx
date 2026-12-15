import type { ConnectorInfo } from '@shared/models'
import { ERROR } from '@renderer/lib/dialog-classes'
import { useConnectorSetup } from '../hooks/useConnectorSetup'
import { AccountRow } from './AccountRow'
import { SecretRow } from './SecretRow'
import { SignInRow } from './SignInRow'

/** Account key (kept in the Keychain) and the site's keys (.env.local), shown once added. */
export function Setup({
  projectId,
  c,
  onChange
}: {
  projectId: string
  c: ConnectorInfo
  onChange: (list?: ConnectorInfo[]) => void
}): React.JSX.Element | null {
  const setup = useConnectorSetup({ projectId, c, onChange })
  if (!c.added || (!c.account && !c.oauth && !c.secrets.length)) return null
  /** One key for the AI and the site (Resend): the site key is the account key unless replaced. */
  const siteSecret = c.account?.siteSecret

  return (
    <div className="flex flex-col">
      <SignInRow c={c} setup={setup} />
      <AccountRow c={c} setup={setup} />
      {c.secrets.map((s) => (
        <SecretRow key={s.name} c={c} s={s} siteSecret={siteSecret} setup={setup} />
      ))}
      {setup.error && <p className={`${ERROR} mt-2`}>{setup.error}</p>}
    </div>
  )
}
