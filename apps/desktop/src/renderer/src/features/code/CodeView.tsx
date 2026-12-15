import '@renderer/lib/monaco'
import { Icon } from '@renderer/components/ui/Icon'
import { IconButton } from '@renderer/components/ui/WorkbenchButton'
import { useEditorLook } from './hooks/useEditorLook'
import { useFileTree } from './hooks/useFileTree'
import { useOpenFiles } from './hooks/useOpenFiles'
import { useFileChanges } from './hooks/useFileChanges'
import { useChangeMarkers } from './hooks/useChangeMarkers'
import { Tree } from './components/Tree'
import { EditorTabs } from './components/EditorTabs'
import { Breadcrumbs } from './components/Breadcrumbs'
import { CodeHost } from './components/CodeHost'

// Read-only on purpose: people look at the code here, and changes go through chat,
// so a stray keystroke can never break the site.

/** The Code tab: the project's files and a read-only editor with change markers. */
export function CodeView({ projectId }: { projectId: string }): React.JSX.Element {
  const { codeFontSize, theme } = useEditorLook()
  const { tree, expanded, toggle, refresh } = useFileTree(projectId)
  const { files, active, setActive, current, open, close } = useOpenFiles(projectId)
  const changes = useFileChanges(projectId, current)
  const { base, setBase, showDiff, setShowDiff, byPath, status, compareWith } = changes
  const { onMount } = useChangeMarkers(current, status, compareWith, showDiff)

  return (
    <div className="tab-view active">
      <div className="code-split">
        <div className="explorer">
          <div className="pane-head">
            <span className="section-label title">Files</span>
            <IconButton title="Refresh" onClick={refresh}>
              <Icon name="refresh" size={14} />
            </IconButton>
          </div>
          <div className="tree">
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
        </div>

        <div className="editor">
          <EditorTabs files={files} active={active} setActive={setActive} close={close} />
          {current && (
            <Breadcrumbs
              current={current}
              base={base}
              setBase={setBase}
              status={status}
              compareWith={compareWith}
              showDiff={showDiff}
              setShowDiff={setShowDiff}
            />
          )}
          <CodeHost
            current={current}
            showDiff={showDiff}
            status={status}
            compareWith={compareWith}
            theme={theme}
            codeFontSize={codeFontSize}
            onMount={onMount}
          />
        </div>
      </div>
    </div>
  )
}
