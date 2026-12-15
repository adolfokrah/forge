import { useFileIcon } from '../hooks/useFileIcon'

/** A file or folder's icon as VS Code shows it (Material Icon Theme). */
export function FileIcon({
  name,
  kind,
  open = false
}: {
  name: string
  kind: 'file' | 'dir'
  open?: boolean
}): React.JSX.Element | null {
  const src = useFileIcon(name, kind, open)
  return src ? <img src={src} alt="" draggable={false} className="size-4 flex-none" /> : null
}
