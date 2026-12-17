// A turn for tests: sensible defaults, every event recorded, and prompts answered
// from a script instead of a person.

import type { PromptAnswer } from '../contract/events'
import type { AskUser, HarnessEvent, NewPrompt, Turn } from '../contract/turn'

export interface FakeTurn {
  turn: Turn
  /** Everything the harness streamed, in order. */
  events: HarnessEvent[]
  /** Every prompt the harness raised. */
  asked: NewPrompt[]
}

/** How the fake person answers: allow tools and approve plans unless told otherwise. */
export interface FakeAnswers {
  permission?: 'allow' | 'always' | 'deny'
  plan?: { approve: boolean; feedback?: string }
}

/** Builds a turn in `cwd` whose events and prompts are recorded. */
export function fakeTurn(
  cwd: string,
  overrides: Partial<Turn> = {},
  answers: FakeAnswers = {}
): FakeTurn {
  const events: HarnessEvent[] = []
  const asked: NewPrompt[] = []
  let next = 0
  const ask: AskUser = (prompt) => {
    asked.push(prompt)
    const answer: PromptAnswer | null =
      prompt.kind === 'permission'
        ? { kind: 'permission', decision: answers.permission ?? 'allow' }
        : prompt.kind === 'plan'
          ? { kind: 'plan', ...(answers.plan ?? { approve: true }) }
          : { kind: 'question', answers: {} }
    return { id: `ask-${++next}`, answer: Promise.resolve(answer) }
  }
  const turn: Turn = {
    cwd,
    prompt: 'Hello',
    images: [],
    recap: null,
    missed: null,
    instructions: 'Follow the house rules.',
    model: 'fake-model',
    permissions: 'auto',
    tools: { pluginDirs: [], skillRoots: [], mcp: [], alwaysTools: [] },
    forgePluginDir: cwd,
    otherProjects: [],
    ask,
    onEvent: (e) => events.push(e),
    ...overrides
  }
  return { turn, events, asked }
}
