// The demo clips play a pretend Forge window at the real window's size, scaled to fit.

/** Every clip's script is this long (script seconds), then loops. */
export const CLIP_SECONDS = 30
/**
 * How much slower than its script a clip plays: every beat, typed line and cursor move
 * gets time to be read (a 30-second script plays in about 51 seconds).
 */
export const PACE = 1.7
export const STAGE_WIDTH = 1280
export const STAGE_HEIGHT = 800
export const STAGE_CENTRE = { x: STAGE_WIDTH / 2, y: STAGE_HEIGHT / 2 }
