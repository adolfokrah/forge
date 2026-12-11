// The tour's three steps, in order, and moving between them.

export type TourStepId = 'chat' | 'artifacts' | 'connectors'

/** One step: what it's called, and what it says under its demo. */
export interface TourStep {
  id: TourStepId
  /** Short name shown above the title ("AI chat"). */
  label: string
  icon: string
  title: string
  body: string
}

/** The steps, with `computer` filled in as "Mac" or "computer". */
export function tourSteps(computer: string): TourStep[] {
  return [
    {
      id: 'chat',
      label: 'AI chat',
      icon: 'comment-discussion',
      title: 'Build by chatting',
      body: 'Say what you want in plain words. The AI builds it and you watch your site appear in the preview. Ask for changes the same way, and undo any of them in History.'
    },
    {
      id: 'artifacts',
      label: 'Artifacts',
      icon: 'layout',
      title: 'Try ideas before you build them',
      body: 'Ask for a few ideas and the AI sketches them as frames on the Artifacts board. Your site stays as it is until you pick a frame and click Build this.'
    },
    {
      id: 'connectors',
      label: 'Connectors',
      icon: 'plug',
      title: 'Plug in other services',
      body: `Connect email, payments, a database and more. Connect a service once, then just ask: the AI builds with it for you. Your keys stay on this ${computer}.`
    }
  ]
}

/** The step after `step` (or before, with `by` -1), kept inside the tour. */
export function moveStep(step: number, by: number, count: number): number {
  return Math.min(count - 1, Math.max(0, step + by))
}
