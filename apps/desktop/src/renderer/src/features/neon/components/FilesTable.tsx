import type { StorageFile } from '@shared/models'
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
import { size } from '../lib/format'
import { fileType } from '../lib/file-type'
import { Thumb } from './Thumb'
import { RowConfirm } from './RowConfirm'

/** A bucket's files (frame split-neon-storage): name, type, size, date, download and delete. */
export function FilesTable({
  projectId,
  bucket,
  files,
  confirm,
  setConfirm,
  remove,
  download
}: {
  projectId: string
  bucket: string
  files: StorageFile[]
  /** The file waiting for "Delete" to be confirmed. */
  confirm: string | null
  setConfirm: (key: string | null) => void
  remove: (key: string) => void
  download: (key: string) => void
}): React.JSX.Element {
  return (
    <Table className="table-fixed border-collapse">
      <TableHeader>
        <TableRow className={ROW}>
          <TableHead className={cn(HEAD_CELL, 'px-1')}>Name</TableHead>
          <TableHead className={cn(HEAD_CELL, 'w-[19%] px-1')}>Type</TableHead>
          <TableHead className={cn(HEAD_CELL, 'w-[14%] px-1')}>Size</TableHead>
          <TableHead className={cn(HEAD_CELL, 'w-[16%] px-1')}>Changed</TableHead>
          <TableHead className={cn(HEAD_CELL, 'w-[90px] px-1')} />
        </TableRow>
      </TableHeader>
      <TableBody>
        {files.map((f) => (
          <TableRow key={f.key} className={ROW}>
            <TableCell className={cn(CELL, 'px-1')} title={f.key}>
              <span className="flex min-w-0 items-center gap-[9px]">
                <Thumb projectId={projectId} bucket={bucket} file={f} />
                <span className="truncate">{f.key}</span>
              </span>
            </TableCell>
            <TableCell className={cn(CELL, QUIET, 'px-1')}>{fileType(f.key)}</TableCell>
            <TableCell className={cn(CELL, QUIET, 'px-1')}>{size(f.size)}</TableCell>
            <TableCell className={cn(CELL, QUIET, 'px-1')}>{friendlyDate(f.modified)}</TableCell>
            <TableCell className={cn(CELL, 'px-1')}>
              {confirm === f.key ? (
                <RowConfirm
                  label="Delete"
                  keepTitle="Keep it"
                  onConfirm={() => remove(f.key)}
                  onKeep={() => setConfirm(null)}
                />
              ) : (
                <span className="flex justify-end gap-[2px]">
                  <Button
                    variant="ghost"
                    size="icon"
                    title="Download"
                    className={ROW_ACTION}
                    onClick={() => download(f.key)}
                  >
                    <Icon name="download" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    title="Delete"
                    className={ROW_ACTION}
                    onClick={() => setConfirm(f.key)}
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
