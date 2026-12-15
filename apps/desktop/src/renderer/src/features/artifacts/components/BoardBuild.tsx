import type { ArtifactsBoard } from '../hooks/useArtifactsBoard'
import { BuildDialog } from './BuildDialog'

/** The Build this dialog, while frames are being sent to be built. */
export function BoardBuild({ b }: { b: ArtifactsBoard }): React.JSX.Element | null {
  const { core, edit } = b
  const { building, setBuilding, onBuilt } = edit.build
  const { data, frames } = core.boardPage
  if (!building) return null
  return (
    <BuildDialog
      projectId={core.projectId}
      ids={building.ids}
      image={building.image}
      frames={frames}
      base={data?.base ?? ''}
      onClose={() => setBuilding(null)}
      styleChanges={data?.styleChanges.length ?? 0}
      components={data?.components ?? []}
      onStarted={(ids, withStyle) => {
        onBuilt(ids)
        if (withStyle) edit.siteSync.styleSyncing()
        setBuilding(null)
      }}
    />
  )
}
