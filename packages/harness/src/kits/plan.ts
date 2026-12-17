// Plan first, for harnesses without a plan mode of their own: the AI is asked for a plan
// and to stop, the person approves it in chat, then the AI is asked to build it.

/** Put before the message: plan only, change nothing yet. */
export const PLAN_ONLY = [
  'Plan first: do not change any files yet.',
  'Look at the project, then reply with a short, numbered plan in plain words for a non-developer: what you will change and how it will look.',
  'End there. The user approves the plan before you build it.',
  ''
].join('\n')

/** Sent once the person approves the plan. */
export const BUILD_PLAN = 'The plan is approved. Build it now, following the plan.'
