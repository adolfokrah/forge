import type { AgentStep } from '@shared/models'

// Reading a skill shows as "Looked at the <name> skill" for every AI helper, however it
// reads the file (Claude's Read, a shell command, an SDK tool, an ACP agent's own read).

const SKILL_FILE = /[/\\]skills[/\\]([\w.-]+)[/\\]SKILL\.md\b/
// Steps that change the file keep their own words.
const CHANGES = /^(Created|Changed|Edited|Write|Change|Edit|Wrote)\b/

/** The step, worded as reading a skill when that's what it does. */
export function skillStep(step: AgentStep): AgentStep {
  const m = step.detail?.match(SKILL_FILE)
  if (!m || CHANGES.test(step.label) || step.added !== undefined) return step
  return { ...step, label: `Looked at the ${m[1]} skill` }
}
