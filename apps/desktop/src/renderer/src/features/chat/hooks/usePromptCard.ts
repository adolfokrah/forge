import { useState } from 'react'
import type { AgentPrompt, PromptAnswer } from '@shared/models'
import { respondToPrompt } from '@renderer/queries/agents'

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
  icon: string
  title: string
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

  const icon =
    prompt.kind === 'question' ? 'question' : prompt.kind === 'plan' ? 'checklist' : 'shield'
  const title =
    prompt.kind === 'question'
      ? 'Forge has a question'
      : prompt.kind === 'plan'
        ? 'Here’s the plan'
        : 'Forge needs your OK'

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
    icon,
    title
  }
}
