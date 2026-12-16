import type { ArtifactFrame, BuildAs } from '@shared/models'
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
  applyStyle = false,
  as: BuildAs = 'site'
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
    `# Build from Design`,
    '',
    `## What the person wants`,
    '',
    ask.trim() || DEFAULT_ASK[as],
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
    ...componentsSection(used, as === 'video'),
    // A video takes the frames' own look; the site's style choices are about the site.
    ...(as === 'video' ? [] : applyStyle ? styleSection(changes) : keepSection(changes)),
    '',
    `## How`,
    '',
    ...HOW[as]
  ].join('\n')
  const name = `${chosen[0].id}-${Date.now()}`
  await writeProjectFile(dir, `${BRIEFS_DIR}/${name}.md`, md + '\n')
  return `${BRIEFS_DIR}/${name}.md`
}

/** What the AI is asked when the person clears the box. */
const DEFAULT_ASK: Record<BuildAs, string> = {
  site: 'Build this into the site.',
  video: 'Make a short video from this.',
  app: 'Build this as screens of the mobile app.'
}

const IMAGES =
  '- Images in a frame: `__site/<path>` is the project’s `public/<path>`; `assets/<name>` is in `.forge/artifacts/frames/assets/`.'
const NOTES =
  '- Do every note: animations, rules (validation, opening hours, conditions) and comments.'
const HANDS_OFF =
  '- Only change what the person asked for. Do not edit anything in .forge/artifacts.'

/** How to build, for each thing Build this can make. */
const HOW: Record<BuildAs, string[]> = {
  site: [
    '- Read each frame file. It is a sketch: rebuild it properly in the real project (its framework, components, routes and data), matching the look closely. Do not copy the file into the site.',
    NOTES,
    `${IMAGES} In the site use \`/<path>\`, and copy assets into the project’s public folder.`,
    '- Keep the frame’s colors, fonts and spacing; add them to the project’s design notes (AGENTS.md) so later pages match. Frames link `.forge/artifacts/frames/style.css`, a copy of the site’s style for sketches: use the project’s own styles and components, not that file.',
    HANDS_OFF,
    '- When it’s built, end your reply with the page it shows on, alone on its own line, like `[preview:/]`, or `[preview:/#pricing]` for one section (the section needs that id); one line for each page or section you built, at most 4.'
  ],
  video: [
    '- Make a Forge Motion video from these frames, following the forge-motion skill: a new folder in `.forge/motion/<short-name>/` (or the video the person has open, if they ask to change it).',
    '- The frames are plain HTML and CSS: use them as the scenes’ starting point, so the video has exactly their look (colors, fonts, spacing, images). Several frames are the video’s scenes, in the order listed, unless the person says otherwise. A frame’s other sizes (its phone version) are there for a vertical cut, if one is asked for.',
    '- Frames link `.forge/artifacts/frames/style.css` (the colors, fonts and sizes they use as variables): copy what the scenes need into the video, with any font imports, so it looks the same on its own.',
    '- Bring it to life: animate what each frame shows (headlines, cards, buttons, numbers) and move between scenes; animation notes say how.',
    NOTES,
    `${IMAGES} Copy the images the video uses into its folder.`,
    '- Do not change the website or the mobile app.',
    HANDS_OFF,
    '- When it’s made, end your reply with `[video:<video-folder>]` alone on its own line.'
  ],
  app: [
    '- Build these frames as screens of the project’s Expo mobile app, following the forge-mobile skill and Expo’s skills: real screens in `src/app/` (Expo Router) with React Native components, not the frame’s HTML.',
    '- Match the look closely (colors, fonts, spacing), adapted to a phone: safe areas, touch-sized buttons, native navigation (tabs or a stack) between the screens.',
    NOTES,
    `${IMAGES} Copy the images into the app’s assets.`,
    '- Do not change the website.',
    HANDS_OFF,
    '- When it’s built, end your reply with `[app]` alone on its own line.'
  ]
}
