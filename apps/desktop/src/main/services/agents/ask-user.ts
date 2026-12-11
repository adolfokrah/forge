import type { PromptAnswer } from '@shared/models'
import type { NewPrompt } from './prompts'

/** Shows a prompt in chat; resolves with the answer, or null if the run stopped. */
export type AskUser = (prompt: NewPrompt) => { id: string; answer: Promise<PromptAnswer | null> }
