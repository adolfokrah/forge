import { useEffect, useRef, useState } from 'react'
import type { OnMount } from '@monaco-editor/react'
import type { FileChange } from '@shared/models'
import { changeMarkers } from '@renderer/lib/line-diff'
import { markerDecoration } from '../lib/code-text'
import type { OpenFile } from './useOpenFiles'

type CodeEditor = Parameters<OnMount>[0]

/** Draws the change markers on the editor's lines; hand `onMount` to the editor. */
export function useChangeMarkers(
  current: OpenFile | null,
  status: FileChange['status'] | undefined,
  compareWith: { text: string | null } | null,
  showDiff: boolean
): { onMount: OnMount } {
  const editorRef = useRef<CodeEditor | null>(null)
  const decorations = useRef<ReturnType<CodeEditor['createDecorationsCollection']> | null>(null)
  // Bumped when an editor mounts, so its markers are drawn.
  const [mounted, setMounted] = useState(0)

  // Changed lines tinted with a brand bar; a mark in the gutter where lines were deleted.
  useEffect(() => {
    const editor = editorRef.current
    if (!editor || showDiff) return
    const marks =
      current && status && compareWith ? changeMarkers(compareWith.text, current.value) : []
    const list = marks.map((m) => ({
      range: { startLineNumber: m.start, startColumn: 1, endLineNumber: m.end, endColumn: 1 },
      options: { isWholeLine: true, ...markerDecoration(m) }
    }))
    if (decorations.current) decorations.current.set(list)
    else decorations.current = editor.createDecorationsCollection(list)
  }, [current, status, compareWith, showDiff, mounted])

  return {
    onMount: (editor) => {
      editorRef.current = editor
      decorations.current = null
      setMounted((n) => n + 1)
    }
  }
}
