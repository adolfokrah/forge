import type { ArtifactComponent, ArtifactFrame } from '@shared/models'

/**
 * Frames that go with the chosen ones: in the same group but a different size (the phone
 * version of a page, say). Other options of the same size are alternatives, and
 * "· Current" is how the site looks now, so neither is sent.
 */
export function companions(chosen: ArtifactFrame[], frames: ArtifactFrame[]): ArtifactFrame[] {
  return frames.filter(
    (f) =>
      !chosen.includes(f) &&
      !/·\s*current\s*$/i.test(f.name) &&
      chosen.some((c) => c.group === f.group && c.size !== f.size)
  )
}

/** The Site style frame: the one that shows style.css. */
export const isStyleFrame = (f: ArtifactFrame): boolean =>
  f.group === 'Site style' ||
  f.name === 'Site style' ||
  f.id === 'style-guide' ||
  f.id === 'site-style'

/** The board components the frames being built use (from each component's "used in"). */
export function componentsUsedBy(
  frames: ArtifactFrame[],
  components: ArtifactComponent[]
): ArtifactComponent[] {
  const ids = new Set(frames.map((f) => f.id))
  return components.filter((c) => c.usedIn.some((id) => ids.has(id)))
}
