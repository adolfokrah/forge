// Artifacts: a board in each project where the AI sketches frames (standalone pages)
// to try ideas before anything is built. The AI writes each frame as its own HTML file
// in .forge/artifacts/frames/; Forge keeps where it sits on the board, the notes pinned
// to it and whether it was built, in .forge/artifacts/board.json. Nothing here touches
// the site: .forge is ignored by git and never runs.
//
// This file is the board's public face: each part lives in its own module beside it.

export { ARTIFACTS_DIR, FRAMES_DIR } from './paths'
export { FRAME_ID, frameMeta } from './frame-meta'
export { freeSpot, place, sheetSpot, tidyLayout } from './layout'
export type { BoardPage, PageOp, Positions } from './types'
export { boardPage, lookingAt, setTurnPage } from './looking'
export { listArtifacts } from './list'
export { duplicateArtifact, newArtifact, updateArtifact } from './frames'
export { moveArtifacts } from './move'
export { arrangeArtifacts, tidyPage } from './arrange'
export { deleteArtifact, restoreArtifact } from './trash'
export { writeBrief } from './briefs'
export { artifactDraft, draftHtml } from './drafts'
export { unwatchArtifacts } from './watch'
export { frameVersions, restoreVersion } from './history'
export { listAssets } from './assets'
export { setStyleVar, styleApplied, styleChanges, styleVars } from './style'
export type { StyleChange, StyleVar } from './style-css'
export { boardPageName, boardPagesNote, changePages, pageForRoute, readPages } from './pages'
