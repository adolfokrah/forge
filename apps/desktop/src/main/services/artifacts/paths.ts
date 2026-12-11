// Where Artifacts keeps its files in a project.

export const ARTIFACTS_DIR = '.forge/artifacts'
export const FRAMES_DIR = `${ARTIFACTS_DIR}/frames`
export const BOARD = `${ARTIFACTS_DIR}/board.json`
export const BRIEFS_DIR = `${ARTIFACTS_DIR}/briefs`
/** The AI asks for a new layout here (one JSON file per request); Forge applies and removes it. */
export const ARRANGE_DIR = `${ARTIFACTS_DIR}/arrange`
export const TRASH_DIR = `${ARTIFACTS_DIR}/trash`
export const HISTORY_DIR = `${ARTIFACTS_DIR}/history`
export const STYLE_FILE = `${FRAMES_DIR}/style.css`
/** style.css as the site's look was when it was last on the site (matched or applied). */
export const STYLE_BASE = `${ARTIFACTS_DIR}/style.base.css`
export const PAGES = `${ARTIFACTS_DIR}/pages.json`
