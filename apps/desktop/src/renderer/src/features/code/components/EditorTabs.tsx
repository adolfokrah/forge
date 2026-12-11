import { Icon } from '@renderer/components/ui/Icon'
import { cn } from '@renderer/lib/cn'
import { fileIcon } from '../lib/files'
import type { OpenFile } from '../hooks/useOpenFiles'

/** The open files as tabs over the editor, each with a close button. */
export function EditorTabs({
  files,
  active,
  setActive,
  close
}: {
  files: OpenFile[]
  active: string | null
  setActive: (path: string) => void
  close: (path: string) => void
}): React.JSX.Element {
  return (
    <div className="tabs" style={{ height: 30 }}>
      {files.map((f) => {
        const fi = fileIcon(f.path)
        return (
          <div
            key={f.path}
            className={cn('tab', f.path === active && 'active')}
            onClick={() => setActive(f.path)}
            title={f.path}
          >
            <Icon name={fi.icon} className={fi.cls} />
            {f.path.split('/').pop()}
            <button
              type="button"
              className="tab-close"
              title="Close"
              onClick={(e) => {
                e.stopPropagation()
                close(f.path)
              }}
            >
              <Icon name="close" size={12} />
            </button>
          </div>
        )
      })}
      <div className="fill" />
    </div>
  )
}
