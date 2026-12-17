// A ready-made stream for any OpenAI-compatible Chat Completions API: OpenAI itself,
// OpenRouter, Groq, Together, DeepInfra, and local servers (Ollama, LM Studio, vLLM).

import { readFile } from 'fs/promises'
import { extname } from 'path'
import type { SdkChunk, SdkContent, SdkMessage, SdkRequest, SdkStream } from './types'

export interface OpenAiCompatibleOptions {
  /** The API's base URL, up to `/v1` (`https://api.openai.com/v1`, `http://localhost:11434/v1`). */
  baseUrl: string
  /** The key, or null for a local server that needs none. */
  apiKey: string | null
  /** Extra headers some providers want (OpenRouter's `HTTP-Referer`, say). */
  headers?: Record<string, string>
}

const IMAGE_TYPES: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif'
}

async function imagePart(path: string): Promise<unknown> {
  const type = IMAGE_TYPES[extname(path).toLowerCase()] ?? 'image/png'
  const data = (await readFile(path)).toString('base64')
  return { type: 'image_url', image_url: { url: `data:${type};base64,${data}` } }
}

/** The conversation in Chat Completions form. */
async function chatMessages(system: string, messages: SdkMessage[]): Promise<unknown[]> {
  const out: unknown[] = [{ role: 'system', content: system }]
  for (const m of messages) {
    const results = m.content.filter((c) => c.type === 'tool-result')
    for (const r of results) out.push({ role: 'tool', tool_call_id: r.id, content: r.output })
    const rest = m.content.filter((c) => c.type !== 'tool-result')
    if (!rest.length) continue
    if (m.role === 'assistant') {
      const text = rest.map((c) => (c.type === 'text' ? c.text : '')).join('')
      const calls = rest.filter(
        (c): c is Extract<SdkContent, { type: 'tool-call' }> => c.type === 'tool-call'
      )
      out.push({
        role: 'assistant',
        content: text || null,
        ...(calls.length
          ? {
              tool_calls: calls.map((c) => ({
                id: c.id,
                type: 'function',
                function: { name: c.name, arguments: JSON.stringify(c.input) }
              }))
            }
          : {})
      })
    } else {
      const parts = await Promise.all(
        rest.map((c) =>
          c.type === 'image'
            ? imagePart(c.path)
            : { type: 'text', text: c.type === 'text' ? c.text : '' }
        )
      )
      out.push({ role: 'user', content: parts })
    }
  }
  return out
}

/** Server-sent events' `data:` payloads, as they arrive. */
async function* events(body: ReadableStream<Uint8Array>): AsyncIterable<string> {
  const decoder = new TextDecoder()
  let buffer = ''
  for await (const bytes of body as unknown as AsyncIterable<Uint8Array>) {
    buffer += decoder.decode(bytes, { stream: true })
    let end: number
    while ((end = buffer.indexOf('\n')) >= 0) {
      const line = buffer.slice(0, end).trim()
      buffer = buffer.slice(end + 1)
      if (line.startsWith('data:')) yield line.slice(5).trim()
    }
  }
}

const REASONS: Record<string, Extract<SdkChunk, { type: 'end' }>['reason']> = {
  tool_calls: 'tool',
  length: 'length',
  content_filter: 'refusal'
}

/** A stream for an OpenAI-compatible API. */
export function openAiCompatible(options: OpenAiCompatibleOptions): SdkStream {
  return async function* (request: SdkRequest): AsyncIterable<SdkChunk> {
    const res = await fetch(`${options.baseUrl.replace(/\/$/, '')}/chat/completions`, {
      method: 'POST',
      signal: request.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(options.apiKey ? { Authorization: `Bearer ${options.apiKey}` } : {}),
        ...options.headers
      },
      body: JSON.stringify({
        model: request.model,
        stream: true,
        messages: await chatMessages(request.system, request.messages),
        ...(request.tools.length
          ? {
              tools: request.tools.map((t) => ({
                type: 'function',
                function: { name: t.name, description: t.description, parameters: t.inputSchema }
              }))
            }
          : {}),
        ...(request.effort ? { reasoning_effort: request.effort } : {})
      })
    })
    if (!res.ok || !res.body) {
      const detail = await res.text().catch(() => '')
      throw new Error(`The API answered ${res.status}${detail ? `: ${detail.slice(0, 300)}` : ''}`)
    }
    const calls = new Map<number, { id: string; name: string; args: string }>()
    let reason: Extract<SdkChunk, { type: 'end' }>['reason'] = 'stop'
    for await (const data of events(res.body)) {
      if (data === '[DONE]') break
      let chunk: {
        choices?: {
          delta?: {
            content?: string | null
            reasoning_content?: string | null
            tool_calls?: {
              index: number
              id?: string
              function?: { name?: string; arguments?: string }
            }[]
          }
          finish_reason?: string | null
        }[]
      }
      try {
        chunk = JSON.parse(data)
      } catch {
        continue
      }
      const choice = chunk.choices?.[0]
      const delta = choice?.delta
      if (delta?.reasoning_content) yield { type: 'thinking', delta: delta.reasoning_content }
      if (delta?.content) yield { type: 'text', delta: delta.content }
      for (const t of delta?.tool_calls ?? []) {
        const call = calls.get(t.index) ?? { id: '', name: '', args: '' }
        if (t.id) call.id = t.id
        if (t.function?.name) call.name += t.function.name
        if (t.function?.arguments) call.args += t.function.arguments
        calls.set(t.index, call)
      }
      if (choice?.finish_reason) reason = REASONS[choice.finish_reason] ?? 'stop'
    }
    for (const [i, call] of calls) {
      let input: Record<string, unknown> = {}
      try {
        input = call.args ? (JSON.parse(call.args) as Record<string, unknown>) : {}
      } catch {
        // a call with broken arguments runs with none; the tool says what's missing
      }
      yield { type: 'tool-call', id: call.id || `call-${i}`, name: call.name, input }
    }
    yield { type: 'end', reason: calls.size ? 'tool' : reason }
  }
}
