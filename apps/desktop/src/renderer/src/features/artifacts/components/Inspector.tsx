import type { ArtifactComponent, ArtifactFrame, Artifacts } from '@shared/models'
import { isStyleFrame } from '../lib/frames'
import type { useFrameVersions } from '../hooks/useFrameVersions'
import type { useImages } from '../hooks/useImages'
import type { useInspectorWidth } from '../hooks/useInspectorWidth'
import type { useInstance } from '../hooks/useInstance'
import type { usePageActions } from '../hooks/usePageActions'
import { ElementPanel } from './ElementPanel'
import { FramePanel } from './FramePanel'
import { InstancePanel } from './InstancePanel'
import { SelectionPanel } from './SelectionPanel'
import { StyleEditor } from './StyleEditor'

/**
 * The inspector: only while something is selected. A component or an element picked in the
 * frame, the Site style, several frames, or one frame.
 */
export function Inspector({
  projectId,
  data,
  selected,
  many,
  pages,
  page,
  components,
  instance,
  versions,
  images,
  panel,
  pageActions,
  goToComponent,
  applyStyle,
  styleVarLive,
  toggleSel,
  openBuild,
  removeNote
}: {
  projectId: string
  data: Artifacts | null
  selected: ArtifactFrame | null
  many: ArtifactFrame[]
  pages: Artifacts['pages']
  page: string
  components: ArtifactComponent[]
  instance: ReturnType<typeof useInstance>
  versions: ReturnType<typeof useFrameVersions>
  images: ReturnType<typeof useImages>
  panel: ReturnType<typeof useInspectorWidth>
  pageActions: ReturnType<typeof usePageActions>
  goToComponent: (name: string) => void
  applyStyle: () => void
  styleVarLive: (name: string, value: string) => void
  toggleSel: (id: string) => void
  openBuild: (ids: string[]) => Promise<void>
  removeNote: (f: ArtifactFrame, id: string) => void
}): React.JSX.Element {
  const { inst, setInst, elSel, setElSel } = instance
  return (
    <aside className="art-inspector">
      <span
        className="art-panel-edge"
        title="Drag to resize. Double-click to reset."
        onMouseDown={panel.startPanelResize}
        onDoubleClick={() => panel.setPanel(280)}
      />
      {selected && inst ? (
        <InstancePanel
          inst={inst}
          component={components.find((c) => c.name === inst.name)}
          onSet={(attr, value) => void instance.setInstance(attr, value)}
          onGoTo={() => goToComponent(inst.name)}
          onDetach={() => void instance.detach()}
          onChat={instance.instanceToChat}
          onBack={() => setInst(null)}
        />
      ) : selected && elSel ? (
        <ElementPanel
          elSel={elSel}
          onBack={() => setElSel(null)}
          onMakeComponent={() => void instance.makeComponent()}
        />
      ) : selected && data?.style && isStyleFrame(selected) ? (
        <StyleEditor
          projectId={projectId}
          version={data.styleVersion}
          changes={data.styleChanges.length}
          onApply={applyStyle}
          live={styleVarLive}
        />
      ) : many.length > 1 ? (
        <SelectionPanel
          many={many}
          pages={pages}
          page={page}
          toggleSel={toggleSel}
          openBuild={openBuild}
          moveToPage={pageActions.moveToPage}
          newPageFor={pageActions.newPageFor}
        />
      ) : selected ? (
        <FramePanel
          selected={selected}
          versions={versions.versions}
          assets={images.assets}
          base={data?.base ?? ''}
          removeNote={removeNote}
          openBuild={openBuild}
          restoreAt={versions.restoreAt}
          assetInto={images.assetInto}
        />
      ) : null}
    </aside>
  )
}
