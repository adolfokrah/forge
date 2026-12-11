import { useLayoutEffect, useRef } from 'react'
import { STAGE_CENTRE, STAGE_HEIGHT, STAGE_WIDTH } from '../lib/stage'
import {
  cameraTransform,
  keepInView,
  resolveCamera,
  resolveMoves,
  valueAt,
  type Point,
  type SceneScript
} from '../lib/timeline'

/**
 * Centres of the parts a script aims at, in the window's own pixels. A target is a
 * `data-tour` name, or a CSS selector for parts drawn by the app's own components.
 */
function measureAnchors(cam: HTMLElement, scale: number, targets: string[]): Record<string, Point> {
  const box = cam.getBoundingClientRect()
  const anchors: Record<string, Point> = {}
  for (const target of targets) {
    const el =
      cam.querySelector<HTMLElement>(`[data-tour="${target}"]`) ??
      (/^[.#[]/.test(target) ? cam.querySelector<HTMLElement>(target) : null)
    const r = el?.getBoundingClientRect()
    if (!r || (!r.width && !r.height)) continue
    anchors[target] = {
      x: (r.left + r.width / 2 - box.left) / scale,
      y: (r.top + r.height / 2 - box.top) / scale
    }
  }
  return anchors
}

/** The named parts and selectors a script aims at. */
function targetsOf(script: SceneScript): string[] {
  const all = [...script.camera.map((k) => k.to), ...script.cursor.map((k) => k.to)]
  return [...new Set(all.filter((x): x is string => typeof x === 'string'))]
}

/**
 * Moves a clip's camera and cursor for time `t`: fits the window to the stage, finds the
 * parts the script aims at, then zooms and points like a screen recording.
 */
export function useStageCamera(
  script: SceneScript,
  t: number
): {
  stageRef: React.RefObject<HTMLDivElement | null>
  camRef: React.RefObject<HTMLDivElement | null>
  cursorRef: React.RefObject<HTMLDivElement | null>
} {
  const stageRef = useRef<HTMLDivElement>(null)
  const camRef = useRef<HTMLDivElement>(null)
  const cursorRef = useRef<HTMLDivElement>(null)
  const applied = useRef(1)

  useLayoutEffect(() => {
    const stage = stageRef.current
    const cam = camRef.current
    const cursor = cursorRef.current
    if (!stage || !cam || !cursor) return
    const fit = stage.clientWidth / STAGE_WIDTH
    const anchors = measureAnchors(cam, applied.current, targetsOf(script))
    const [x, y, zoom] = valueAt(resolveCamera(script.camera, anchors, STAGE_CENTRE), t)
    const [cx, cy] = valueAt(resolveMoves(script.cursor, anchors, STAGE_CENTRE), t)
    // The pointer always stays in the shot, even when the camera looks elsewhere.
    const look = keepInView({ x, y, scale: zoom }, { x: cx, y: cy }, STAGE_WIDTH, STAGE_HEIGHT)
    const view = cameraTransform(look, STAGE_WIDTH, STAGE_HEIGHT)
    cam.style.transform = `translate(${view.tx * fit}px, ${view.ty * fit}px) scale(${view.scale * fit})`
    applied.current = view.scale * fit
    cursor.style.transform = `translate(${cx}px, ${cy}px)`
  })

  return { stageRef, camRef, cursorRef }
}
