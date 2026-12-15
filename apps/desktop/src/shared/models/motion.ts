// Forge Motion: videos made in code for a project (see services/motion).

/** Where Forge Motion's video tools are: not there yet, being set up, ready, or failed. */
export type MotionRuntimeState = 'missing' | 'installing' | 'ready' | 'failed'

export interface MotionRuntimeStatus {
  state: MotionRuntimeState
  /** While installing: what's happening now, in plain words. */
  step?: string
  /** After a failed setup: what went wrong, in plain words. */
  error?: string
}

/** Where something selected in the Motion editor lives: its video, file and the moment shown. */
export interface MotionPick {
  /** The video's folder name. */
  video: string
  /** The composition file inside the video's folder (index.html, compositions/intro.html…). */
  file: string
  /** The playhead, in seconds. */
  time: number
}

/** How an export renders: quickly for a look, or at full quality. */
export type ExportQuality = 'draft' | 'delivery'

/** An export in progress or finished, for the Export popover. */
export type MotionExport =
  | { videoId: string; state: 'running'; percent: number }
  | { videoId: string; state: 'done'; file: string }
  | { videoId: string; state: 'failed'; error: string }

/** One video in a project's .forge/motion folder. */
export interface MotionVideo {
  /** The video's folder name. */
  id: string
  /** Its name, as people see it. */
  name: string
  /** When its files last changed (ISO time). */
  updatedAt: string
  /** Rendered files in its renders folder, newest first (paths inside the project). */
  renders: string[]
}
