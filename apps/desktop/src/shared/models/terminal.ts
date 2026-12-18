/** A terminal running in Forge: one of a project's (its Terminal tab) or a sign-in's (no project). */
export interface TerminalSession {
  id: string
  /** The project whose folder it runs in; null for an AI's sign-in. */
  projectId: string | null
  /** "Terminal", "Terminal 2"… or the sign-in's title. */
  name: string
  /** Its program ended (a sign-in stays open to read; a project's terminal closes). */
  exited: boolean
}
