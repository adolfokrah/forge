import type { ArtifactFrame } from '@shared/models'
import { readProjectFile, writeProjectFile } from '../files/safe-write'
import { componentsSection, keepSection, styleSection, type UsedComponent } from './brief-text'
import { componentsIn, opens } from './component-model'
import { listComponents } from './components'
import { BRIEFS_DIR, FRAMES_DIR } from './paths'
import { styleChanges } from './style'

// The brief "Build this" hands the AI.

/**
 * The brief "Build this" hands the AI: what to do, the frames (with their linked frames
 * from the same group) and every note, in a file it reads. Returns the file's path in
 * the project.
 */
export async function writeBrief(
  dir: string,
  ids: string[],
  ask: string,
  frames: ArtifactFrame[],
  applyStyle = false
): Promise<string> {
  const changes = await styleChanges(dir)
  const chosen = frames.filter((f) => ids.includes(f.id))
  if (!chosen.length) throw new Error('Pick a frame to build.')
  // Companions: same group, another size (the phone version). Other options of the same
  // size are alternatives and "· Current" is the site as it is: neither is sent.
  const linked = frames.filter(
    (f) =>
      !ids.includes(f.id) &&
      !/·\s*current\s*$/i.test(f.name) &&
      chosen.some((c) => c.group === f.group && c.size !== f.size)
  )
  // The board components these frames use, with the variants they use.
  const { list } = await listComponents(dir)
  const usedVariants = new Map<string, Set<string>>()
  for (const f of [...chosen, ...linked]) {
    const html = (await readProjectFile(dir, `${FRAMES_DIR}/${f.id}.html`)) ?? ''
    for (const name of componentsIn(html)) {
      const set = usedVariants.get(name) ?? new Set<string>()
      for (const m of opens(html, name)) {
        const v = /\bvariant\s*=\s*"([^"]*)"/i.exec(m[1] ?? '')?.[1]
        if (v) set.add(v)
      }
      usedVariants.set(name, set)
    }
  }
  const used: UsedComponent[] = list
    .filter((c) => usedVariants.has(c.name))
    .map((c) => ({
      name: c.name,
      title: c.title,
      source: c.source,
      variants: [...(usedVariants.get(c.name) ?? [])]
    }))
  const describe = (f: ArtifactFrame): string =>
    [
      `### ${f.name}`,
      `- File: \`${FRAMES_DIR}/${f.id}.html\` (${f.size === 'phone' ? 'phone, 390 wide' : f.size === 'section' ? 'a section, 1280 wide' : 'desktop page, 1280 wide'})`,
      ...(f.notes.length
        ? [
            '- Notes pinned on it (x, y are pixels in the frame; find the element there):',
            ...f.notes.map(
              (n) =>
                `  - **${n.kind === 'animation' ? 'Animation' : n.kind === 'rule' ? 'Rule' : 'Comment'}** at (${n.x}, ${n.y}): ${n.text}`
            )
          ]
        : [])
    ].join('\n')
  const md = [
    `# Build from Artifacts`,
    '',
    `## What the person wants`,
    '',
    ask.trim() || 'Build this into the site.',
    '',
    `## Frames to build`,
    '',
    ...chosen.map(describe),
    ...(linked.length
      ? [
          '',
          `## Goes with it (other sizes of the same design, e.g. the phone version)`,
          '',
          ...linked.map(describe)
        ]
      : []),
    ...componentsSection(used),
    ...(applyStyle ? styleSection(changes) : keepSection(changes)),
    '',
    `## How`,
    '',
    '- Read each frame file. It is a sketch: rebuild it properly in the real project (its framework, components, routes and data), matching the look closely. Do not copy the file into the site.',
    '- Do every note: animations, rules (validation, opening hours, conditions) and comments.',
    '- Images in a frame: `__site/<path>` is the project’s `public/<path>` (use `/<path>` in the site); `assets/<name>` is in `.forge/artifacts/frames/assets/` (copy it into the project’s public folder).',
    '- Keep the frame’s colors, fonts and spacing; add them to the project’s design notes (AGENTS.md) so later pages match. Frames link `.forge/artifacts/frames/style.css`, a copy of the site’s style for sketches: use the project’s own styles and components, not that file.',
    '- Only change what the person asked for. Do not edit anything in .forge/artifacts.',
    '- When it’s built, end your reply with the page it shows on, alone on its own line, like `[preview:/]`, or `[preview:/#pricing]` for one section (the section needs that id); one line for each page or section you built, at most 4.'
  ].join('\n')
  const name = `${chosen[0].id}-${Date.now()}`
  await writeProjectFile(dir, `${BRIEFS_DIR}/${name}.md`, md + '\n')
  return `${BRIEFS_DIR}/${name}.md`
}
