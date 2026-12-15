import type { Effort, PermissionLevel, SetupStep, SlashCommandInfo } from '@shared/models'
import type { IconName } from '@renderer/lib/icons'

/** The AI plan's name, by agent. */
export const NAME = {
  claude: 'Claude',
  codex: 'ChatGPT',
  deepseek: 'DeepSeek',
  antigravity: 'Gemini'
} as const

/** How hard the AI thinks (the model picker's Thinking), with what each is for. */
export const LEVELS: { id: Effort; label: string; hint: string }[] = [
  { id: 'low', label: 'Low', hint: 'Small changes. Fastest, uses the least of your plan.' },
  { id: 'medium', label: 'Medium', hint: 'Good for most requests.' },
  { id: 'high', label: 'High', hint: 'Big or tricky changes. Slower, uses more of your plan.' }
]

/** A message longer than this many characters folds. */
export const FOLD_CHARS = 1200

/** A new project's first steps, as the chat shows them. */
export const SETUP_LABELS: Record<SetupStep, string> = {
  files: 'Created your project',
  install: 'Getting the building blocks ready',
  preview: 'Starting the live preview'
}

/** The skill menu's groups: where each command comes from. */
export const GROUPS: Record<SlashCommandInfo['source'], { label: string; icon: IconName }> = {
  project: { label: 'This project', icon: 'mortar-board' },
  forge: { label: 'Built into Forge', icon: 'sparkle' },
  yours: { label: 'Yours', icon: 'account' },
  'built-in': { label: 'AI commands', icon: 'terminal' }
}

/** The "Something else…" chip's value in a question's choices. */
export const OTHER = '\u0000other'

/** The composer's Permissions menu (frame split-browser): what the AI may do without asking. */
export const PERMISSION_OPTIONS: {
  id: PermissionLevel
  label: string
  hint: string
  icon: 'shield' | 'shield-check' | 'warning'
}[] = [
  {
    id: 'ask',
    label: 'Always ask',
    hint: 'Asks before commands, installs and web pages. Safest.',
    icon: 'shield'
  },
  {
    id: 'auto',
    label: 'Auto',
    hint: 'Allows routine actions; only asks about risky ones.',
    icon: 'shield-check'
  },
  {
    id: 'skip',
    label: 'Skip all permissions',
    hint: 'Never asks. Only if you know what you’re doing.',
    icon: 'warning'
  }
]
