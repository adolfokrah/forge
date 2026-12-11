import Editor, { DiffEditor, type OnMount } from '@monaco-editor/react'
import type { FileChange } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { languageFor } from '@renderer/lib/monaco'
import type { OpenFile } from '../hooks/useOpenFiles'

/** The open file in Monaco, side by side with its base when comparing, or a hint when none is open. */
export function CodeHost({
  current,
  showDiff,
  status,
  compareWith,
  theme,
  codeFontSize,
  onMount
}: {
  current: OpenFile | null
  showDiff: boolean
  status: FileChange['status'] | undefined
  compareWith: { text: string | null } | null
  theme: string
  codeFontSize: number
  onMount: OnMount
}): React.JSX.Element {
  return (
    <div className="code-host">
      {current?.error ? (
        <div className="preview-empty">
          <div>
            <Icon name="info" size={20} />
            {current.error}
          </div>
        </div>
      ) : current && showDiff && status && compareWith ? (
        <DiffEditor
          key={`diff:${current.path}`}
          language={languageFor(current.path)}
          original={compareWith.text ?? ''}
          modified={current.value}
          theme={theme}
          options={{
            readOnly: true,
            originalEditable: false,
            renderSideBySide: true,
            useInlineViewWhenSpaceIsLimited: true,
            fontSize: codeFontSize,
            fontFamily: 'SF Mono, Menlo, Monaco, Consolas, monospace',
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            automaticLayout: true
          }}
        />
      ) : current ? (
        <Editor
          key={current.path}
          path={current.path}
          language={languageFor(current.path)}
          value={current.value}
          theme={theme}
          onMount={onMount}
          options={{
            readOnly: true,
            domReadOnly: true,
            readOnlyMessage: { value: 'Read only. Ask in chat to change the code.' },
            fontSize: codeFontSize,
            fontFamily: 'SF Mono, Menlo, Monaco, Consolas, monospace',
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 2,
            renderLineHighlight: 'line',
            padding: { top: 6 }
          }}
        />
      ) : (
        <div className="preview-empty">
          <div>Pick a file on the left to see its code.</div>
        </div>
      )}
    </div>
  )
}
