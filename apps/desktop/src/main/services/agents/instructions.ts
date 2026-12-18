import { readFile } from 'fs/promises'
import { dirname, join, sep } from 'path'
import base from '../../../../resources/agent-instructions.md?asset'
import pluginManifest from '../../../../resources/forge-plugin/.claude-plugin/plugin.json?asset'

// What every AI run is told, for Claude and Codex alike: Forge's working rules
// plus its built-in design skills (resources/forge-plugin).

/**
 * Forge's built-in skills, as a Claude Code plugin folder. In the packaged app
 * it's the unpacked copy next to the archive: Claude and Codex read it from disk.
 */
export const FORGE_PLUGIN_DIR = dirname(dirname(pluginManifest)).replace(
  `app.asar${sep}`,
  `app.asar.unpacked${sep}`
)

export const FORGE_SKILLS = [
  {
    name: 'forge-design',
    when: 'before creating or restyling any page, site, screen or component'
  },
  { name: 'forge-copy', when: 'whenever you write words that appear on a page' },
  {
    name: 'forge-app-ui',
    when: 'when building app screens (dashboards, admin, forms, tables, settings, sign-in)'
  },
  {
    name: 'forge-styles',
    when: 'in Design, to make, match, update or change the site style, and before sketching when .forge/artifacts/frames/style.css is missing'
  },
  {
    name: 'forge-components',
    when: 'in Design, to make or rebuild components (from the site, the frames, or from scratch, as many as there are), make an element a component, or write or change a component'
  },
  {
    name: 'forge-mobile',
    when: 'in a mobile app project (Expo / React Native): screens, navigation, native features and getting ready for the stores'
  },
  {
    name: 'forge-desktop',
    when: 'in a desktop app project (Electron): screens, the main process, native features (files, menus, tray, notifications), testing in the real window and building installers'
  },
  {
    name: 'forge-motion',
    when: 'for any video, motion graphic, launch or promo film, social clip, explainer or animation meant to play as a video'
  },
  {
    name: 'impeccable',
    when: 'after building or changing any UI (pages, screens, components), to refine it: its polish pass (reference/polish.md) on what you changed, and audit, layout, typeset, colorize, clarify or animate when that part is weak; also when the person asks to polish, critique, audit or redesign'
  },
  {
    name: 'forge-github',
    when: 'when the person asks to save, send or back up changes with git (GitHub or any other service), get the latest changes or ask for a review, and when changes on the server clash with changes here'
  },
  {
    name: 'forge-review',
    when: 'at the end of every request that changed how a page looks or reads, after the impeccable polish pass, before your summary'
  }
] as const

export const skillFile = (name: string): string =>
  join(FORGE_PLUGIN_DIR, 'skills', name, 'SKILL.md')

/** The rules block naming the built-in skills and where they live. */
export function skillsBlock(): string {
  return [
    '',
    '## Forge design skills (always use them)',
    '',
    "Forge's job is to make sites and apps that look professionally designed, never generic AI output. Read and follow these skills; they apply on top of everything above:",
    '',
    ...FORGE_SKILLS.map((s) => `- **${s.name}**: ${s.when}. File: \`${skillFile(s.name)}\``),
    '',
    'Read a skill file in full the first time it applies in a conversation. Project skills in `.claude/skills/` and notes in AGENTS.md win where they disagree.',
    ''
  ].join('\n')
}

let cached: string | null = null

export async function agentInstructions(): Promise<string> {
  cached ??= (await readFile(base, 'utf-8')) + skillsBlock()
  return cached
}
