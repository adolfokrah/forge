import type { AgentStep } from '@shared/models'

// Reading a skill shows as "Looked at the <name> skill" for every AI helper, however it
// reads the file (Claude's Read, a shell command, an SDK tool, an ACP agent's own read).

const SKILL_FILE = /[/\\]skills[/\\]([\w.-]+)[/\\]SKILL\.md\b/
// Steps that change the file keep their own words.
const CHANGES = /^(Created|Changed|Edited|Write|Change|Edit|Wrote)\b/
// A step whose detail is a command counts only when the command just reads (rm, mv or a
// redirect into the file keep their own words).
const READS = /^\s*(cat|head|tail|less|more|bat|nl|sed\s+-n|type|Get-Content|gc)\b[^>|;&]*$/i
const COMMAND = /^[\w.-]+\s/

/** The step, worded as reading a skill when that's what it does. */
export function skillStep(step: AgentStep): AgentStep {
  const m = step.detail?.match(SKILL_FILE)
  if (!m || CHANGES.test(step.label) || step.added !== undefined) return step
  const detail = step.detail ?? ''
  if (COMMAND.test(detail.trim()) && !READS.test(detail)) return step
  return { ...step, label: `Looked at the ${m[1]} skill` }
}
