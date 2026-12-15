import type { StorageFile } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Button, IconButton } from '@renderer/components/ui/WorkbenchButton'
import { size, when } from '../lib/format'
import { Thumb } from './Thumb'

/** A bucket's files: thumbnail, name, size, date, and download or delete. */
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
    <table className="db-grid files-grid">
      <thead>
        <tr>
          <th style={{ width: 44 }} />
          <th>Name</th>
          <th style={{ width: 90 }}>Size</th>
          <th style={{ width: 170 }}>Changed</th>
          <th style={{ width: 120 }} />
        </tr>
      </thead>
      <tbody>
        {files.map((f) => {
          return (
            <tr key={f.key}>
              <td>
                <Thumb projectId={projectId} bucket={bucket} file={f} />
              </td>
              <td title={f.key}>{f.key}</td>
              <td>{size(f.size)}</td>
              <td>{when(f.modified)}</td>
              <td className="files-actions">
                {confirm === f.key ? (
                  <>
                    <Button
                      variant="secondary"
                      style={{ height: 22 }}
                      onClick={() => remove(f.key)}
                    >
                      Delete
                    </Button>
                    <IconButton title="Keep it" onClick={() => setConfirm(null)}>
                      <Icon name="close" />
                    </IconButton>
                  </>
                ) : (
                  <>
                    <IconButton title="Download" onClick={() => download(f.key)}>
                      <Icon name="cloud-download" />
                    </IconButton>
                    <IconButton title="Delete" onClick={() => setConfirm(f.key)}>
                      <Icon name="trash" />
                    </IconButton>
                  </>
                )}
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
