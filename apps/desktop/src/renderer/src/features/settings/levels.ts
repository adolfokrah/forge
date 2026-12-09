import type { PermissionLevel } from '@shared/models'
import { COMPUTER } from '../../lib/osWords'

/** How much Forge does before asking: shown in project settings and in Settings > Permissions. */
export const LEVELS: { id: PermissionLevel; label: string; hint: string; icon: string }[] = [
  {
    id: 'ask',
    label: 'Always ask',
    hint: 'The AI edits project files on its own. Forge shows a card before the AI runs commands, installs packages or opens a web page, and before the preview runs changed start commands, scripts or config files. Code the AI writes still runs in the live preview. Safest.',
    icon: 'shield'
  },
  {
    id: 'auto',
    label: 'Allow routine actions',
    hint: 'A safety check approves everyday actions; you are only asked about risky ones.',
    icon: 'pass'
  },
  {
    id: 'skip',
    label: 'Skip all permissions',
    hint: `The AI never asks and can change anything on this ${COMPUTER}, not only this project. Only for people who know what they are doing.`,
    icon: 'warning'
  }
]
