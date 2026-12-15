import type { ArtifactComponent } from '@shared/models'
import { useAskAi } from './useAskAi'
import { useBoardPage } from './useBoardPage'
import { useBoardView } from './useBoardView'
import { useChatLink } from './useChatLink'
import { useDragState } from './useDragState'
import { useFrameBridge } from './useFrameBridge'
import { useFrameHeights } from './useFrameHeights'
import { useFramePictures } from './useFramePictures'
import { useNotices } from './useNotices'
import { useSelection } from './useSelection'
import { useShownFrames } from './useShownFrames'
import { useTools } from './useTools'
import { useUndo } from './useUndo'

/** The board's own state: its data and page, the frames shown, tools, selection, view and drags. */
export interface BoardCore {
  projectId: string
  active: boolean
  chat: ReturnType<typeof useChatLink>
  notices: ReturnType<typeof useNotices>
  boardPage: ReturnType<typeof useBoardPage>
  components: ArtifactComponent[]
  bridge: ReturnType<typeof useFrameBridge>
  tools: ReturnType<typeof useTools>
  selection: ReturnType<typeof useSelection>
  drags: ReturnType<typeof useDragState>
  heights: ReturnType<typeof useFrameHeights>
  shownFrames: ReturnType<typeof useShownFrames>
  boardView: ReturnType<typeof useBoardView>
  pictures: ReturnType<typeof useFramePictures>
  ai: ReturnType<typeof useAskAi>
  undo: ReturnType<typeof useUndo>
}

/** The board's own state, before anything acts on it. */
export function useBoardCore(projectId: string, active: boolean): BoardCore {
  const chat = useChatLink(projectId)
  const notices = useNotices()
  const { setError } = notices
  const boardPage = useBoardPage(projectId, active)
  const { data, frames } = boardPage
  const bridge = useFrameBridge({ projectId, data })
  const tools = useTools()
  const selection = useSelection()
  const drags = useDragState()
  const heights = useFrameHeights(projectId)
  const shownFrames = useShownFrames({
    frames,
    heights: heights.heights,
    moving: drags.moving,
    sizing: drags.sizing,
    sel: selection.sel,
    selIds: selection.selIds
  })
  const boardView = useBoardView({ shown: shownFrames.shown })
  const pictures = useFramePictures({ frameEls: bridge.frameEls, viewNow: boardView.viewNow })
  const ai = useAskAi({
    projectId,
    chat,
    setError,
    pictureOf: pictures.pictureOf,
    draftFor: pictures.draftFor
  })
  const undo = useUndo({ projectId, setError })
  return {
    projectId,
    active,
    chat,
    notices,
    boardPage,
    components: data?.components ?? [],
    bridge,
    tools,
    selection,
    drags,
    heights,
    shownFrames,
    boardView,
    pictures,
    ai,
    undo
  }
}
