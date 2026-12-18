import { askOnce } from '../agents/ask-once'
import { gitRun } from './git-remote'
import { branch } from './local-repo'

/** What the AI suggests for a new review: its title and the note for the reviewer. */
export interface ReviewDraft {
  title: string
  note: string
}

const MAX_CONTEXT = 12_000

const INSTRUCTIONS =
  'You write pull request titles and descriptions. Do not use any tools and do not ask questions. ' +
  'Reply with JSON only, no code fence: {"title": "...", "note": "..."}. ' +
  'title: under 70 characters, plain words, says what changed (no "feat:" prefixes). ' +
  'note: a short markdown description for the reviewer: one sentence on what and why, then a few bullet points of the main changes. ' +
  'Write for the reviewer, not about yourself.'

async function out(dir: string, args: string[]): Promise<string> {
  const res = await gitRun(dir, args, {})
  return res.code === 0 ? res.stdout : ''
}

/** The changes a new review would send: version notes, changed files and the diff. */
async function changes(dir: string): Promise<string> {
  const base = `origin/${await branch(dir)}`
  const [log, stat, diff] = await Promise.all([
    out(dir, ['log', '--format=- %s%n%b', `${base}..HEAD`]),
    out(dir, ['diff', '--stat', base]),
    out(dir, ['diff', base, '--', '.', ':(exclude)*lock*', ':(exclude)*.lock'])
  ])
  return `Versions:\n${log.trim()}\n\nFiles changed:\n${stat.trim()}\n\nDiff:\n${diff}`.slice(
    0,
    MAX_CONTEXT
  )
}

/** Pulls the JSON object out of a reply (models sometimes wrap it in a fence or a sentence). */
export function parseDraft(reply: string): ReviewDraft {
  const json = reply.slice(reply.indexOf('{'), reply.lastIndexOf('}') + 1)
  const parsed = JSON.parse(json) as Partial<ReviewDraft>
  const title = typeof parsed.title === 'string' ? parsed.title.trim().slice(0, 200) : ''
  if (!title) throw new Error('The AI didn’t suggest a title.')
  const note = typeof parsed.note === 'string' ? parsed.note.trim().slice(0, 5000) : ''
  return { title, note }
}

/** Asks the person's AI to write the title and note for sending the project's changes for review. */
export async function draftReview(dir: string, modelId: string): Promise<ReviewDraft> {
  const context = await changes(dir)
  if (!context.replace(/^\w[\w ]*:\s*$/gm, '').trim())
    throw new Error('There are no new changes to describe.')
  const reply = await askOnce({
    cwd: dir,
    modelId,
    instructions: INSTRUCTIONS,
    prompt: `Write the title and note for a pull request with these changes.\n\n${context}`
  })
  return parseDraft(reply)
}
