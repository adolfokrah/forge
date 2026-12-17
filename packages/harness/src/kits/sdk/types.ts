// The SDK kit's shapes: a conversation in a provider-neutral form, the tools the model
// can call, and what one streamed model call yields. A harness maps these to its
// provider's API; the kit runs everything else.

import type { Effort } from '../../contract/events'

/** One piece of a message. */
export type SdkContent =
  | { type: 'text'; text: string }
  /** An image on disk (absolute path); the harness encodes it the way its API wants. */
  | { type: 'image'; path: string }
  | { type: 'tool-call'; id: string; name: string; input: Record<string, unknown> }
  | { type: 'tool-result'; id: string; output: string; isError?: boolean }

export interface SdkMessage {
  role: 'user' | 'assistant'
  content: SdkContent[]
}

/** A tool the model may call, described with a JSON schema for its input. */
export interface SdkTool {
  name: string
  description: string
  inputSchema: Record<string, unknown>
}

/** What one streamed model call yields, in order. */
export type SdkChunk =
  | { type: 'text'; delta: string }
  | { type: 'thinking'; delta: string }
  | { type: 'tool-call'; id: string; name: string; input: Record<string, unknown> }
  /** The call is over: why. `tool` when it asked for tools and waits for their results. */
  | { type: 'end'; reason: 'stop' | 'tool' | 'length' | 'refusal' }

/** One model call. */
export interface SdkRequest {
  model: string
  /** The system prompt: Forge's instructions. */
  system: string
  messages: SdkMessage[]
  tools: SdkTool[]
  effort?: Effort
  /** Aborts the call when the person stops the reply. */
  signal: AbortSignal
}

/** Streams one model call. The whole provider integration a harness writes. */
export type SdkStream = (request: SdkRequest) => AsyncIterable<SdkChunk>
