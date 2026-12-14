import type { Effort, SetupStep, SlashCommandInfo } from '@shared/models'

/** The AI plan's name, by agent. */
export const NAME = {
  claude: 'Claude',
  codex: 'ChatGPT',
  deepseek: 'DeepSeek',
  antigravity: 'Gemini'
} as const

/** The effort levels, with what each is for. */
export const LEVELS: { id: Effort; label: string; hint: string }[] = [
  { id: 'low', label: 'Quick', hint: 'Small changes. Fastest, uses the least of your plan.' },
  { id: 'medium', label: 'Balanced', hint: 'Good for most requests.' },
  { id: 'high', label: 'Thorough', hint: 'Big or tricky changes. Slower, uses more of your plan.' }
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
export const GROUPS: Record<SlashCommandInfo['source'], { label: string; icon: string }> = {
  project: { label: 'This project', icon: 'mortar-board' },
  forge: { label: 'Built into Forge', icon: 'sparkle' },
  yours: { label: 'Yours', icon: 'account' },
  'built-in': { label: 'AI commands', icon: 'terminal' }
}
