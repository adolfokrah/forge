import type { ArtifactsBoard } from '../hooks/useArtifactsBoard'
import { ComponentsPanel } from './ComponentsPanel'
import { Dock } from './Dock'
import { ImagesPanel } from './ImagesPanel'

/** The dock, and the Images and Components panels it opens. */
export function BoardTools({ b }: { b: ArtifactsBoard }): React.JSX.Element {
  const { core, edit, parts } = b
  const { data, allFrames, page } = core.boardPage
  const { selected } = core.shownFrames
  const { tool, setTool, frameSize, chooseSize } = core.tools
  const { view, zoomAt, fit } = core.boardView
  const { imagesOpen, setImagesOpen, assets, assetInto } = parts.images
  const { componentsOpen, setComponentsOpen, componentInto, goToComponent } = parts.componentActions
  return (
    <>
      {imagesOpen && (
        <ImagesPanel
          assets={assets}
          base={data?.base ?? ''}
          selected={selected}
          onClose={() => setImagesOpen(false)}
          assetInto={assetInto}
        />
      )}
      {componentsOpen && (
        <ComponentsPanel
          components={core.components}
          onClose={() => setComponentsOpen(false)}
          onUse={(c) => void componentInto(c)}
          onGoTo={goToComponent}
          onRebuild={() => void edit.siteSync.rebuildComponents()}
          selectedName={selected && !selected.id.startsWith('cmp-') ? selected.name : null}
        />
      )}
      {allFrames.length > 0 && (
        <Dock
          tool={tool}
          setTool={setTool}
          zoom={view.z}
          shift={parts.side.shift}
          onZoomIn={() => zoomAt(1.25)}
          onZoomOut={() => zoomAt(0.8)}
          onFit={() => fit()}
          onTidy={page === 'components' ? undefined : () => void edit.tidy.tidy()}
          frameSize={frameSize}
          onFrameSize={chooseSize}
          imagesOpen={imagesOpen}
          onImages={() => setImagesOpen((o) => !o)}
          componentsOpen={componentsOpen}
          onComponents={() => setComponentsOpen((o) => !o)}
        />
      )}
    </>
  )
}
