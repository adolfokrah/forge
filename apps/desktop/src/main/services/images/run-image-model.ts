// The image model a reply should use: the one the person picked, when they picked an
// OpenRouter image model for the chat (the chat itself runs on OpenCode's agent).

const picked = new Map<string, string>()

/** Remembers the reply's image model for its project (null: the default). */
export function setImageModel(projectId: string, model: string | null): void {
  if (model) picked.set(projectId, model)
  else picked.delete(projectId)
}

/** The image model for a project's reply now, or null for the default. */
export function imageModelFor(projectId: string): string | null {
  return picked.get(projectId) ?? null
}
