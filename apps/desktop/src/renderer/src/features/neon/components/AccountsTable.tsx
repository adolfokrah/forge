import type { AuthUser } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Button, IconButton } from '@renderer/components/ui/WorkbenchButton'
import { when } from '../lib/format'

/** The people who signed up: name, email, whether it's checked, when they joined, and remove. */
export function AccountsTable({
  users,
  confirm,
  setConfirm,
  remove
}: {
  users: AuthUser[]
  /** The account waiting for "Remove" to be confirmed. */
  confirm: string | null
  setConfirm: (id: string | null) => void
  remove: (id: string) => void
}): React.JSX.Element {
  return (
    <table className="db-grid">
      <thead>
        <tr>
          <th>Name</th>
          <th>Email</th>
          <th style={{ width: 110 }}>Email checked</th>
          <th style={{ width: 170 }}>Joined</th>
          <th style={{ width: 120 }} />
        </tr>
      </thead>
      <tbody>
        {users.map((u) => (
          <tr key={u.id}>
            <td>{u.name || <span className="muted">No name</span>}</td>
            <td title={u.email}>{u.email}</td>
            <td>{u.verified ? 'Yes' : <span className="muted">Not yet</span>}</td>
            <td>{when(u.created)}</td>
            <td className="files-actions">
              {confirm === u.id ? (
                <>
                  <Button variant="secondary" style={{ height: 22 }} onClick={() => remove(u.id)}>
                    Remove
                  </Button>
                  <IconButton title="Keep this account" onClick={() => setConfirm(null)}>
                    <Icon name="close" />
                  </IconButton>
                </>
              ) : (
                <IconButton title="Remove this account" onClick={() => setConfirm(u.id)}>
                  <Icon name="trash" />
                </IconButton>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
