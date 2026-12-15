import type { EnvVar, LiveEnvRow } from '@shared/models'
import { TableCell, TableRow } from '@renderer/components/ui/table'
import { BODY_ROW, CELL } from '../../lib/classes'
import { maskValue } from '../../lib/secrets'
import { useSecretRow } from '../../hooks/useSecretRow'
import { LiveStatus } from './LiveStatus'
import { SecretEditRow } from './SecretEditRow'
import { SecretMenu } from './SecretMenu'

/** One secret: its name, its hidden value, where it stands on the live site, and its menu. */
export function SecretRow({
  secret,
  live,
  put
}: {
  secret: EnvVar
  live: LiveEnvRow | undefined
  put: (key: string, value: string | null) => Promise<boolean>
}): React.JSX.Element {
  const row = useSecretRow(secret, put)
  if (row.editing)
    return (
      <SecretEditRow
        name={secret.key}
        draft={row.draft}
        setDraft={row.setDraft}
        onSave={row.saveEdit}
        onCancel={row.cancelEdit}
      />
    )
  return (
    <TableRow className={BODY_ROW}>
      <TableCell className={`${CELL} font-mono text-[12.5px] break-all`}>{secret.key}</TableCell>
      <TableCell className={`${CELL} truncate font-mono text-[12.5px] text-text-faint`}>
        {row.shown ? secret.value || '—' : maskValue(secret.value)}
      </TableCell>
      <TableCell className={CELL}>
        <LiveStatus row={live} />
      </TableCell>
      <TableCell className={CELL}>
        <SecretMenu
          name={secret.key}
          shown={row.shown}
          onToggleShown={row.toggleShown}
          onEdit={row.startEdit}
          onRemove={row.remove}
        />
      </TableCell>
    </TableRow>
  )
}
