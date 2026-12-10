import { describe, expect, it } from 'vitest'
import { createWriteTap, partialJsonString, type FileDraft } from './write-tap'

const ev = (event: object): string => JSON.stringify({ type: 'stream_event', event })

describe('files being written, while they are typed', () => {
  it('decodes a JSON string that is cut off, leaving out a half escape', () => {
    expect(partialJsonString('a\\nb\\"c"rest', 0)).toEqual({ text: 'a\nb"c', closed: true })
    expect(partialJsonString('abc\\', 0)).toEqual({ text: 'abc', closed: false })
    expect(partialJsonString('x\\u00', 0)).toEqual({ text: 'x', closed: false })
    expect(partialJsonString('x\\u00e9', 0)).toEqual({ text: 'xé', closed: false })
  })

  it('rebuilds a Write as its pieces arrive, and says when it is done', () => {
    const seen: FileDraft[] = []
    const tap = createWriteTap((d) => seen.push(d))
    const json = JSON.stringify({
      file_path: '/p/.forge/artifacts/frames/hero.html',
      content: '<h1>Hi</h1>\n<p>there</p>'
    })
    tap(
      ev({
        type: 'content_block_start',
        index: 2,
        content_block: { type: 'tool_use', id: 't1', name: 'Write' }
      })
    )
    for (let i = 0; i < json.length; i += 7)
      tap(
        ev({
          type: 'content_block_delta',
          index: 2,
          delta: { type: 'input_json_delta', partial_json: json.slice(i, i + 7) }
        })
      )
    tap(ev({ type: 'content_block_stop', index: 2 }))
    const last = seen.at(-1)!
    expect(last).toMatchObject({
      id: 't1',
      path: '/p/.forge/artifacts/frames/hero.html',
      done: true
    })
    expect(last.content).toBe('<h1>Hi</h1>\n<p>there</p>')
    const lengths = seen.map((d) => d.content.length)
    expect(lengths.every((n, i) => i === 0 || n >= lengths[i - 1])).toBe(true)
    expect(seen.length).toBeGreaterThan(3)
  })

  it('reports an Edit as a change in progress, and ignores other tools and text', () => {
    const seen: FileDraft[] = []
    const tap = createWriteTap((d) => seen.push(d))
    tap(
      ev({
        type: 'content_block_start',
        index: 0,
        content_block: { type: 'tool_use', id: 'b', name: 'Bash' }
      })
    )
    tap(
      ev({
        type: 'content_block_delta',
        index: 0,
        delta: { type: 'input_json_delta', partial_json: '{"command":"ls"}' }
      })
    )
    tap(
      ev({
        type: 'content_block_start',
        index: 1,
        content_block: { type: 'tool_use', id: 'e', name: 'Edit' }
      })
    )
    tap(
      ev({
        type: 'content_block_delta',
        index: 1,
        delta: { type: 'input_json_delta', partial_json: '{"file_path":"/p/a.html","old' }
      })
    )
    tap(ev({ type: 'content_block_stop', index: 1 }))
    expect(seen.map((d) => [d.id, d.edit, d.done])).toEqual([
      ['e', true, false],
      ['e', true, true]
    ])
  })
})
