// Watches Claude's stream for files being written, while they're still being typed.
// A Write tool call arrives as small pieces of JSON (`input_json_delta`) long before the
// file is saved; this rebuilds the file path and the content so far, so Artifacts can
// show a frame filling in live instead of all at once at the end.

export interface FileDraft {
  /** The tool call's id. */
  id: string
  path: string
  /** The file's content so far (all of it when `done`). */
  content: string
  done: boolean
  /** An Edit to an existing file: only that it's being changed (no content). */
  edit?: boolean
}

/**
 * The text of a JSON string that may be cut off, from just after its opening quote:
 * escapes are decoded and an unfinished escape at the end is left out. Exported for tests.
 */
export function partialJsonString(s: string, start: number): { text: string; closed: boolean } {
  let out = ''
  for (let i = start; i < s.length; i++) {
    const c = s[i]
    if (c === '"') return { text: out, closed: true }
    if (c !== '\\') {
      out += c
      continue
    }
    const n = s[i + 1]
    if (n === undefined) break
    if (n === 'u') {
      const hex = s.slice(i + 2, i + 6)
      if (hex.length < 4) break
      out += String.fromCharCode(parseInt(hex, 16))
      i += 5
      continue
    }
    out += ({ n: '\n', t: '\t', r: '\r', b: '\b', f: '\f' } as Record<string, string>)[n] ?? n
    i++
  }
  return { text: out, closed: false }
}

/** A string field of a JSON object that may be cut off; null until its value has started. */
export function partialField(json: string, key: string): { text: string; closed: boolean } | null {
  const m = new RegExp(`"${key}"\\s*:\\s*"`).exec(json)
  return m ? partialJsonString(json, m.index + m[0].length) : null
}

/** Feeds stream-json lines; calls `onDraft` as Write (and Edit) calls are typed and finished. */
export function createWriteTap(onDraft: (d: FileDraft) => void): (line: string) => void {
  const open = new Map<number, { id: string; name: string; json: string }>()
  return (line) => {
    if (!line.includes('"stream_event"')) return
    let m: {
      type?: string
      event?: {
        type?: string
        index?: number
        content_block?: { type?: string; id?: string; name?: string }
        delta?: { type?: string; partial_json?: string }
      }
    }
    try {
      m = JSON.parse(line)
    } catch {
      return
    }
    const e = m.event
    if (m.type !== 'stream_event' || !e || typeof e.index !== 'number') return
    if (e.type === 'content_block_start') {
      const b = e.content_block
      if (b?.type === 'tool_use' && b.id && (b.name === 'Write' || b.name === 'Edit'))
        open.set(e.index, { id: b.id, name: b.name, json: '' })
      return
    }
    const call = open.get(e.index)
    if (!call) return
    if (e.type === 'content_block_delta' && e.delta?.type === 'input_json_delta') {
      call.json += e.delta.partial_json ?? ''
      const path = partialField(call.json, 'file_path')
      if (!path?.closed) return
      if (call.name === 'Edit')
        return onDraft({ id: call.id, path: path.text, content: '', done: false, edit: true })
      const content = partialField(call.json, 'content')
      if (content) onDraft({ id: call.id, path: path.text, content: content.text, done: false })
      return
    }
    if (e.type === 'content_block_stop') {
      open.delete(e.index)
      const path = partialField(call.json, 'file_path')
      if (!path?.closed) return
      const content = call.name === 'Write' ? partialField(call.json, 'content') : null
      onDraft({
        id: call.id,
        path: path.text,
        content: content?.text ?? '',
        done: true,
        ...(call.name === 'Edit' ? { edit: true } : {})
      })
    }
  }
}
