import type { PreviewStatus } from '@shared/models'
import { runBlocked } from '../projects/setup'
import { getProject } from '../projects/store'
import { startVersionPreview, stopVersionPreview, versionKey } from './version-preview'

// History's "preview this version" buttons, so the IPC handlers stay thin.

/** Starts a preview of an older version, once the project's code may run. */
export async function previewVersion(
  projectId: string,
  hash: string
): Promise<{ key: string; status: PreviewStatus }> {
  const project = await getProject(projectId)
  // An older version runs the project's own code, so it waits like the live preview.
  const blocked = await runBlocked(project)
  if (blocked) throw new Error(blocked)
  const fresh = await getProject(project.id)
  const status = await startVersionPreview(
    project.id,
    project.path,
    hash,
    fresh.approvedStart ?? ''
  )
  return { key: versionKey(project.id, hash), status }
}

/** Stops the preview of an older version. */
export async function stopPreviewOfVersion(projectId: string, hash: string): Promise<void> {
  const project = await getProject(projectId)
  await stopVersionPreview(project.id, project.path, hash)
}
