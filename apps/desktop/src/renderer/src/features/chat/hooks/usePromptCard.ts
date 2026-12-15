import { useState } from 'react'
import type { AgentPrompt, PromptAnswer } from '@shared/models'
import { respondToPrompt } from '@renderer/queries/agents'
import { permissionHeading } from '../lib/permission'

/** A waiting card's answers as they're picked or typed, and sending the reply. */
export function usePromptCard(
  projectId: string,
  prompt: AgentPrompt
): {
  sending: boolean
  error: string | null
  picks: Record<string, string[]>
  setPicks: React.Dispatch<React.SetStateAction<Record<string, string[]>>>
  changing: boolean
  setChanging: (changing: boolean) => void
  feedback: string
  setFeedback: (feedback: string) => void
  reply: (a: PromptAnswer) => Promise<void>
  title: string
  /** A permission's own words under the command, when the heading doesn't already say it. */
  note: string | null
} {
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [picks, setPicks] = useState<Record<string, string[]>>({})
  const [changing, setChanging] = useState(false)
  const [feedback, setFeedback] = useState('')

  const reply = async (a: PromptAnswer): Promise<void> => {
    setSending(true)
    setError(null)
    const res = await respondToPrompt(projectId, prompt.id, a)
    if (!res.success) {
      setSending(false)
      setError(res.error.message)
    }
  }

  const title =
    prompt.kind === 'question'
      ? prompt.questions.length === 1
        ? 'A question first'
        : 'A few questions first'
      : prompt.kind === 'plan'
        ? 'The plan is ready.'
        : permissionHeading(prompt.title)
  const note =
    prompt.kind === 'permission' &&
    (!prompt.detail || permissionHeading(prompt.title) === permissionHeading(''))
      ? prompt.title
      : null

  return {
    sending,
    error,
    picks,
    setPicks,
    changing,
    setChanging,
    feedback,
    setFeedback,
    reply,
    title,
    note
  }
}
