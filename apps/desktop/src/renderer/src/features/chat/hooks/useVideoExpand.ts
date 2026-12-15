import { useVideoViewer } from '@renderer/stores/videoViewer'

/** Opens a chat video in the viewer from the second it's at; nothing inside the viewer itself. */
export function useVideoExpand(src: string, inViewer: boolean): ((at: number) => void) | undefined {
  const show = useVideoViewer((s) => s.show)
  return inViewer ? undefined : (at) => show(src, at)
}
