import { createServer } from 'http'
import type { AddressInfo } from 'net'
import { describe, expect, it } from 'vitest'
import { openAiCompatible } from './openai-compatible'
import type { SdkChunk } from './types'

// A stand-in Chat Completions server: streams text, then a tool call split over chunks.
const serve = async (seen: unknown[]): Promise<{ url: string; close: () => void }> => {
  const server = createServer((req, res) => {
    let body = ''
    req.on('data', (b) => (body += b))
    req.on('end', () => {
      seen.push({ auth: req.headers.authorization, body: JSON.parse(body) })
      res.writeHead(200, { 'Content-Type': 'text/event-stream' })
      const send = (o: unknown): boolean => res.write(`data: ${JSON.stringify(o)}\n\n`)
      send({ choices: [{ delta: { content: 'Hel' } }] })
      send({ choices: [{ delta: { content: 'lo' } }] })
      send({
        choices: [
          {
            delta: {
              tool_calls: [
                { index: 0, id: 'c1', function: { name: 'read_file', arguments: '{"pa' } }
              ]
            }
          }
        ]
      })
      send({
        choices: [
          {
            delta: { tool_calls: [{ index: 0, function: { arguments: 'th":"a.txt"}' } }] },
            finish_reason: 'tool_calls'
          }
        ]
      })
      res.end('data: [DONE]\n\n')
    })
  })
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r))
  const { port } = server.address() as AddressInfo
  return { url: `http://127.0.0.1:${port}/v1`, close: () => server.close() }
}

describe('the OpenAI-compatible stream', () => {
  it('streams text and whole tool calls, and sends the conversation in Chat Completions form', async () => {
    const seen: { auth?: string; body: { messages: { role: string }[]; tools: unknown[] } }[] = []
    const server = await serve(seen)
    try {
      const stream = openAiCompatible({ baseUrl: server.url, apiKey: 'sk-test' })
      const chunks: SdkChunk[] = []
      for await (const c of stream({
        model: 'gpt-test',
        system: 'Be brief.',
        messages: [
          { role: 'user', content: [{ type: 'text', text: 'Hi' }] },
          {
            role: 'assistant',
            content: [{ type: 'tool-call', id: 'c0', name: 'list_files', input: {} }]
          },
          { role: 'user', content: [{ type: 'tool-result', id: 'c0', output: 'a.txt' }] }
        ],
        tools: [{ name: 'read_file', description: 'Read', inputSchema: { type: 'object' } }],
        signal: new AbortController().signal
      }))
        chunks.push(c)
      expect(chunks).toEqual([
        { type: 'text', delta: 'Hel' },
        { type: 'text', delta: 'lo' },
        { type: 'tool-call', id: 'c1', name: 'read_file', input: { path: 'a.txt' } },
        { type: 'end', reason: 'tool' }
      ])
      expect(seen[0].auth).toBe('Bearer sk-test')
      expect(seen[0].body.messages.map((m) => m.role)).toEqual([
        'system',
        'user',
        'assistant',
        'tool'
      ])
      expect(seen[0].body.tools).toHaveLength(1)
    } finally {
      server.close()
    }
  })
})
