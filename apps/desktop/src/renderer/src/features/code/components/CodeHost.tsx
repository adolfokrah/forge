import Editor, { DiffEditor, type BeforeMount, type OnMount } from '@monaco-editor/react'
import type { FileChange } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { languageFor } from '@renderer/lib/monaco'
import type { OpenFile } from '../hooks/useOpenFiles'

/** The open file in Monaco (read-only), side by side with its base when comparing, or a hint when none is open. */
export function CodeHost({
  current,
  showDiff,
  status,
  compareWith,
  theme,
  codeFontSize,
  beforeMount,
  onMount
}: {
  current: OpenFile | null
  showDiff: boolean
  status: FileChange['status'] | undefined
  compareWith: { text: string | null } | null
  theme: string
  codeFontSize: number
  beforeMount: BeforeMount
  onMount: OnMount
}): React.JSX.Element {
  return (
    <div className="relative min-h-0 flex-1">
      {current?.error ? (
        <div className="flex h-full flex-col items-center justify-center gap-2 px-6 text-center text-[13.5px] text-text-muted">
          <Icon name="info" className="size-5 text-text-faint" />
          {current.error}
        </div>
      ) : current && showDiff && status && compareWith ? (
        <DiffEditor
          key={`diff:${current.path}`}
          language={languageFor(current.path)}
          original={compareWith.text ?? ''}
          modified={current.value}
          theme={theme}
          beforeMount={beforeMount}
          options={{
            readOnly: true,
            originalEditable: false,
            renderSideBySide: true,
            useInlineViewWhenSpaceIsLimited: true,
            fontSize: codeFontSize,
            fontFamily:
              "'Google Sans Code Variable', ui-monospace, SFMono-Regular, Menlo, monospace",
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
          beforeMount={beforeMount}
          onMount={onMount}
          options={{
            readOnly: true,
            domReadOnly: true,
            readOnlyMessage: { value: 'Read only. Ask in chat to change the code.' },
            fontSize: codeFontSize,
            fontFamily:
              "'Google Sans Code Variable', ui-monospace, SFMono-Regular, Menlo, monospace",
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 2,
            // Like VS Code: coloured bracket pairs, matching brackets, indent guides, folding.
            renderLineHighlight: 'line',
            bracketPairColorization: { enabled: true },
            matchBrackets: 'always',
            guides: { indentation: true, bracketPairs: 'active' },
            lineHeight: Math.round(codeFontSize * 1.65),
            lineDecorationsWidth: 14,
            glyphMargin: false,
            folding: true,
            padding: { top: 10, bottom: 10 }
          }}
        />
      ) : (
        <div className="flex h-full items-center justify-center text-[13.5px] text-text-faint">
          Pick a file on the left to see its code.
        </div>
      )}
    </div>
  )
}
