import { mkdtemp, readFile, writeFile } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'
import { describe, expect, it } from 'vitest'
import { imageFromReply, imageRequest, isImageModel } from './image-request'
import { makeImage, nameFor } from './make-image'

const PNG = Buffer.from('89504e470d0a1a0a', 'hex').toString('base64')
const reply = (url: string): unknown => ({
  choices: [{ message: { content: 'Here it is.', images: [{ image_url: { url } }] } }]
})

describe('making pictures with OpenRouter', () => {
  it('knows image models by their ids', () => {
    for (const id of [
      'google/gemini-3.1-flash-image',
      'google/gemini-nano-banana-2.1',
      'openai/gpt-5.4-image-2',
      'openrouter/google/gemini-3-pro-image'
    ])
      expect(isImageModel(id)).toBe(true)
    for (const id of ['opencode/big-pickle', 'anthropic/claude-sonnet-4-5', 'google/gemini-3-pro'])
      expect(isImageModel(id)).toBe(false)
  })

  it('asks for image output, with reference pictures as data URLs', () => {
    const body = imageRequest('m', 'a red apple', [{ mimeType: 'image/png', data: PNG }])
    expect(body).toMatchObject({ model: 'm', modalities: ['image', 'text'] })
    expect(JSON.stringify(body)).toContain(`data:image/png;base64,${PNG}`)
  })

  it('reads the picture back, or says why there is none', () => {
    expect(imageFromReply(reply(`data:image/png;base64,${PNG}`))).toEqual({
      mimeType: 'image/png',
      data: PNG
    })
    expect(imageFromReply({ error: { message: 'No credit' } })).toEqual({ error: 'No credit' })
    expect(
      imageFromReply({ choices: [{ message: { content: 'I can only describe it.' } }] })
    ).toEqual({
      error: 'The model answered without a picture: I can only describe it.'
    })
  })

  it('saves the picture in the project, sending the references along', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'make-image-'))
    await writeFile(join(dir, 'shot.png'), Buffer.from(PNG, 'base64'))
    let sent = ''
    const fetchImpl = (async (_url: string, init: { body: string }) => {
      sent = init.body
      return { status: 200, json: async () => reply(`data:image/png;base64,${PNG}`) }
    }) as unknown as typeof fetch
    const path = await makeImage({
      projectDir: dir,
      prompt: 'A moody evening workspace wallpaper',
      references: ['shot.png'],
      key: 'k',
      fetchImpl
    })
    expect(path).toMatch(/^\.forge\/generated\/a-moody-evening-workspace-wallpaper-\w+\.png$/)
    expect((await readFile(join(dir, path))).toString('base64')).toBe(PNG)
    expect(sent).toContain('image_url')
    expect(nameFor('!!!')).toBe('image')
    // A JPEG asked for as ".png" is saved as what it is.
    const jpeg = (async () => ({
      status: 200,
      json: async () => reply(`data:image/jpeg;base64,${PNG}`)
    })) as unknown as typeof fetch
    expect(
      await makeImage({
        projectDir: dir,
        prompt: 'x',
        references: [],
        path: 'public/hero.png',
        key: 'k',
        fetchImpl: jpeg
      })
    ).toBe('public/hero.jpg')
  })
})
