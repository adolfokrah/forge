import type { EnvVar } from '@shared/models'
import { COMPUTER } from '@renderer/lib/osWords'
import { useLiveEnv } from '../../hooks/useLiveEnv'
import { useSecrets } from '../../hooks/useSecrets'
import { Hint } from '../layout/Hint'
import { PageHeader } from '../layout/PageHeader'
import { SettingsTable } from '../layout/SettingsTable'
import { LiveEnvNote } from './LiveEnvNote'
import { RemovedSecretRow } from './RemovedSecretRow'
import { SecretAddForm } from './SecretAddForm'
import { SecretRow } from './SecretRow'

/**
 * Secrets & keys: the project's .env.local values, each saved as it's added, changed or
 * removed. For a published project, each also says where it stands on the live site.
 */
export function SecretsPage({
  projectId,
  initial
}: {
  projectId: string
  initial: EnvVar[]
}): React.JSX.Element {
  const { vars, error, put } = useSecrets(projectId, initial)
  const live = useLiveEnv(projectId)
  return (
    <>
      <PageHeader title="Secrets & keys">
        Private keys this project uses, kept in .env.local on this {COMPUTER} and never saved to
        GitHub. The preview restarts when you save.
      </PageHeader>
      {(vars.length > 0 || live.removed.length > 0) && (
        <SettingsTable
          head={['Name', 'Value', 'On the live site', '']}
          widths={['31%', '24.5%', '36.5%', '8%']}
        >
          {vars.map((v) => (
            <SecretRow key={v.key} secret={v} live={live.byKey.get(v.key)} put={put} />
          ))}
          {live.removed.map((r) => (
            <RemovedSecretRow key={r.key} row={r} />
          ))}
        </SettingsTable>
      )}
      <SecretAddForm vars={vars} put={put} />
      {error && <p className="mt-2 text-[12px] text-destructive">{error}</p>}
      <Hint>
        Only names starting with <span className="font-mono text-[11.5px]">VITE_</span> reach the
        page in the browser. Keep private keys without it.
      </Hint>
      {live.published && <LiveEnvNote live={live.live} error={live.error} />}
    </>
  )
}
