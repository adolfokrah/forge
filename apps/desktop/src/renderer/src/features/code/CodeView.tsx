import '@renderer/lib/monaco'
import { ScrollArea } from '@renderer/components/ui/scroll-area'
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup
} from '@renderer/components/ui/resizable'
import { usePanelLayout } from '@renderer/hooks/usePanelLayout'
import { useEditorLook } from './hooks/useEditorLook'
import { useFileTree } from './hooks/useFileTree'
import { useOpenFiles } from './hooks/useOpenFiles'
import { useFileChanges } from './hooks/useFileChanges'
import { useChangeMarkers } from './hooks/useChangeMarkers'
import { useChangeHint } from './hooks/useChangeHint'
import { languageLabel } from './lib/code-text'
import { Tree } from './components/Tree'
import { EditorTabs } from './components/EditorTabs'
import { CodeFooter } from './components/CodeFooter'
import { CodeHost } from './components/CodeHost'

// Read-only on purpose: people look at the code here, and changes go through chat,
// so a stray keystroke can never break the site.

/**
 * The Code tab (frames split-code): the project's files at the left, a read-only editor
 * with the AI's changes marked, and a line saying what changed and when.
 */
export function CodeView({ projectId }: { projectId: string }): React.JSX.Element {
  const { codeFontSize, theme, beforeMount } = useEditorLook()
  const { tree, expanded, toggle } = useFileTree(projectId)
  const { files, active, setActive, current, open, close } = useOpenFiles(projectId)
  const changes = useFileChanges(projectId, current)
  const { base, setBase, showDiff, setShowDiff, byPath, status, compareWith } = changes
  const { onMount } = useChangeMarkers(current, status, compareWith, showDiff)
  const hint = useChangeHint(current, status, compareWith, base)
  const layout = usePanelLayout('code')

  return (
    <ResizablePanelGroup orientation="horizontal" className="min-h-0 flex-1" {...layout}>
      <ResizablePanel id="files" defaultSize={200} minSize={140} maxSize={480}>
        <ScrollArea className="h-full min-h-0 bg-ink-2 [&_[data-slot=scroll-area-viewport]>div]:block!">
          <div className="px-[6px] py-2 text-[13.5px]">
            <div className="px-2 pt-1 pb-2 text-[12px] font-medium text-text-faint">Files</div>
            <Tree
              nodes={tree}
              depth={0}
              expanded={expanded}
              toggle={toggle}
              active={active}
              onOpen={open}
              changes={byPath}
            />
          </div>
        </ScrollArea>
      </ResizablePanel>
      <ResizableHandle />
      <ResizablePanel id="editor" minSize={320}>
        <div className="flex h-full min-h-0 min-w-0 flex-col">
          <EditorTabs
            files={files}
            active={active}
            setActive={setActive}
            close={close}
            changes={byPath}
            hint={hint}
          />
          <CodeHost
            current={current}
            showDiff={showDiff}
            status={status}
            compareWith={compareWith}
            theme={theme}
            codeFontSize={codeFontSize}
            beforeMount={beforeMount}
            onMount={onMount}
          />
          {current && (
            <CodeFooter
              language={languageLabel(current.path)}
              base={base}
              setBase={setBase}
              status={status}
              compareWith={compareWith}
              showDiff={showDiff}
              setShowDiff={setShowDiff}
            />
          )}
        </div>
      </ResizablePanel>
    </ResizablePanelGroup>
  )
}
