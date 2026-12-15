import type { ArtifactComponent, ArtifactFrame, Artifacts } from '@shared/models'
import { cn } from '@renderer/lib/cn'
import { SIDE_PANEL } from '../lib/classes'
import { isStyleFrame } from '../lib/frames'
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
 * The details down the board's right side: a component or an element picked in a frame, the
 * Site style, several frames, or one frame. Drag its left edge to resize it.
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
  images,
  panel,
  pageActions,
  goToComponent,
  applyStyle,
  styleVarLive,
  toggleSel,
  openBuild,
  removeNote,
  onClose
}: {
  projectId: string
  data: Artifacts | null
  selected: ArtifactFrame | null
  many: ArtifactFrame[]
  pages: Artifacts['pages']
  page: string
  components: ArtifactComponent[]
  instance: ReturnType<typeof useInstance>
  images: ReturnType<typeof useImages>
  panel: ReturnType<typeof useInspectorWidth>
  pageActions: ReturnType<typeof usePageActions>
  goToComponent: (name: string) => void
  applyStyle: () => void
  styleVarLive: (name: string, value: string) => void
  toggleSel: (id: string) => void
  openBuild: (ids: string[]) => Promise<void>
  removeNote: (f: ArtifactFrame, id: string) => void
  onClose: () => void
}): React.JSX.Element {
  const { inst, setInst, elSel, setElSel } = instance
  return (
    <aside
      data-board-panel
      aria-label="Details"
      data-testid="inspector"
      className={cn(SIDE_PANEL, 'gap-3 overflow-x-hidden px-3 py-3 select-text')}
      style={{ width: panel.panelW }}
      onMouseDown={(e) => e.stopPropagation()}
    >
      <span
        className="absolute top-0 bottom-0 left-0 z-[5] w-1.5 cursor-col-resize hover:bg-brand/40"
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
          onClose={onClose}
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
          onClose={onClose}
        />
      ) : selected ? (
        <FramePanel
          selected={selected}
          assets={images.assets}
          base={data?.base ?? ''}
          removeNote={removeNote}
          openBuild={openBuild}
          assetInto={images.assetInto}
          onClose={onClose}
        />
      ) : null}
    </aside>
  )
}
