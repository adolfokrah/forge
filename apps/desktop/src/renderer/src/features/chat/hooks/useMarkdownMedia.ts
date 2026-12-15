import { useState } from 'react'
import { videoEmbedUrl, webMediaFile } from '@shared/video-embed'
import { useProject } from '@renderer/queries/projects'
import { mediaUrl } from '@renderer/queries/media'
import { useImageViewer } from '@renderer/stores/imageViewer'
import { viewerImage } from './useMediaFile'
import { mediaKindOf, projectMediaPath } from '../lib/media'

/**
 * A markdown image or video in a reply. A file in the project loads from there (the
 * window can't load local paths directly); images open in Forge's viewer; a YouTube or Vimeo link
 * plays in their player; a video or sound file on the web plays in place.
 */
export function useMarkdownMedia(
  projectId: string | undefined,
  src: string,
  alt: string
): {
  url: string
  /** What to call it: its alt text, or its file name. */
  name: string
  kind: 'image' | 'video' | 'audio' | 'embed'
  missing: boolean
  onError: () => void
  open: (() => void) | null
} {
  const project = useProject(projectId)
  const [missing, setMissing] = useState(false)
  const show = useImageViewer((s) => s.show)
  const path = project && projectId ? projectMediaPath(src, project.path) : null
  const embed = path ? null : videoEmbedUrl(src)
  const name = alt || (src.split(/[?#]/)[0].split('/').pop() ?? '')
  const base = { name, missing, onError: () => setMissing(true) }
  if (path && projectId)
    return {
      ...base,
      url: mediaUrl(projectId, path),
      kind: mediaKindOf(path) ?? 'image',
      open: () => show([viewerImage(projectId, path)], 0)
    }
  if (embed) return { ...base, url: embed, kind: 'embed', open: null }
  const webKind = webMediaFile(src) ?? 'image'
  return {
    ...base,
    url: src,
    kind: webKind,
    // A picture on the web opens in the viewer too (it can't be opened as a project file).
    open: webKind === 'image' ? () => show([{ src, name, projectId: null, path: null }], 0) : null
  }
}
