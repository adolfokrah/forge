import type { ArtifactsBoard } from '../hooks/useArtifactsBoard'
import { Inspector } from './Inspector'
import { VersionsSheet } from './VersionsSheet'

/** Down the board's right side: the selected frame's versions, or the selection's details. */
export function BoardSide({ b }: { b: ArtifactsBoard }): React.JSX.Element {
  const { core, edit, parts } = b
  const { data, pages, page } = core.boardPage
  const { selected, many } = core.shownFrames
  const { versions, side } = parts
  return (
    <>
      {side.showVersions && selected && versions.versions && (
        <VersionsSheet
          frame={selected}
          base={data?.base ?? ''}
          versions={versions.versions}
          current={versions.current}
          onShow={(at) => void versions.stepTo(selected.id, at)}
          onClose={() => versions.setSheetOpen(false)}
        />
      )}
      {side.showDetails && (
        <Inspector
          projectId={core.projectId}
          data={data}
          selected={selected}
          many={many}
          pages={pages}
          page={page}
          components={core.components}
          instance={parts.instance}
          images={parts.images}
          panel={parts.panel}
          pageActions={edit.pageActions}
          goToComponent={parts.componentActions.goToComponent}
          applyStyle={edit.siteSync.applyStyle}
          styleVarLive={core.bridge.styleVarLive}
          toggleSel={core.selection.toggleSel}
          openBuild={edit.build.openBuild}
          removeNote={edit.notes.removeNote}
          onClose={side.closeDetails}
        />
      )}
    </>
  )
}
