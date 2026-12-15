import type { AuthUser } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@renderer/components/ui/table'
import { cn } from '@renderer/lib/cn'
import { friendlyDate } from '@renderer/features/database/lib/dates'
import { CELL, HEAD_CELL, QUIET, ROW, ROW_ACTION } from '@renderer/features/database/lib/classes'
import { RowConfirm } from './RowConfirm'

/** The people who signed up (frame split-neon-accounts): name, email, checked, joined, remove. */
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
    <Table className="table-fixed border-collapse">
      <TableHeader>
        <TableRow className={ROW}>
          <TableHead className={cn(HEAD_CELL, 'w-[21%] font-sans')}>Name</TableHead>
          <TableHead className={cn(HEAD_CELL, 'font-sans')}>Email</TableHead>
          <TableHead className={cn(HEAD_CELL, 'w-[17%] font-sans')}>Email checked</TableHead>
          <TableHead className={cn(HEAD_CELL, 'w-[19%] font-sans')}>Joined</TableHead>
          <TableHead className={cn(HEAD_CELL, 'w-[110px]')} />
        </TableRow>
      </TableHeader>
      <TableBody>
        {users.map((u) => (
          <TableRow key={u.id} className={cn(ROW, confirm === u.id && 'bg-ink-2 hover:bg-ink-2')}>
            <TableCell className={CELL}>
              {u.name || <span className={QUIET}>No name</span>}
            </TableCell>
            <TableCell className={cn(CELL, QUIET)} title={u.email}>
              {u.email}
            </TableCell>
            <TableCell className={cn(CELL, !u.verified && QUIET)}>
              {u.verified ? 'Yes' : 'Not yet'}
            </TableCell>
            <TableCell className={cn(CELL, QUIET)}>{friendlyDate(u.created)}</TableCell>
            <TableCell className={CELL}>
              {confirm === u.id ? (
                <RowConfirm
                  label="Remove"
                  keepTitle="Keep this account"
                  onConfirm={() => remove(u.id)}
                  onKeep={() => setConfirm(null)}
                />
              ) : (
                <span className="flex justify-end">
                  <Button
                    variant="ghost"
                    size="icon"
                    title="Remove this account"
                    className={ROW_ACTION}
                    onClick={() => setConfirm(u.id)}
                  >
                    <Icon name="trash" />
                  </Button>
                </span>
              )}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
