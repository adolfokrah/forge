/** Paste and drag-and-drop support for a message box. */
export function dropHandlers(onFiles: (files: FileList) => void): {
  onPaste: React.ClipboardEventHandler
  onDragOver: React.DragEventHandler
  onDrop: React.DragEventHandler
} {
  return {
    onPaste: (e) => {
      if (e.clipboardData.files.length) {
        e.preventDefault()
        onFiles(e.clipboardData.files)
      }
    },
    onDragOver: (e) => {
      if (e.dataTransfer.types.includes('Files')) e.preventDefault()
    },
    onDrop: (e) => {
      if (e.dataTransfer.files.length) {
        e.preventDefault()
        onFiles(e.dataTransfer.files)
      }
    }
  }
}
