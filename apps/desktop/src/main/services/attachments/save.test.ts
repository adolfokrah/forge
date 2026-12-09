import { describe, expect, it, vi } from 'vitest'

vi.mock('./screenshot', () => ({ captureSite: vi.fn() }))
const { isFigmaUrl, promptWithAttachments, safeFileName } = await import('./save')

describe('attachments', () => {
  it('spots Figma links, including subdomains', () => {
    expect(isFigmaUrl('https://www.figma.com/design/abc/Home')).toBe(true)
    expect(isFigmaUrl('https://notfigma.com')).toBe(false)
  })

  it('keeps file names safe and the extension true to the file type', () => {
    expect(safeFileName('../../My Mockup!.exe', 'image/png')).toMatch(
      /^My-Mockup-[0-9a-f]{6}\.png$/
    )
  })

  it('tells the agent where each attachment is', () => {
    const prompt = promptWithAttachments('Make it like this', [
      { kind: 'file', name: 'hero.png', path: '.forge/attachments/hero-1a2b3c.png' },
      {
        kind: 'link',
        url: 'https://stripe.com/',
        screenshot: '.forge/attachments/site-1.png',
        figma: false
      },
      { kind: 'link', url: 'https://figma.com/design/x', screenshot: null, figma: true }
    ])
    expect(prompt).toContain('.forge/attachments/hero-1a2b3c.png')
    expect(prompt).toContain('A screenshot is at .forge/attachments/site-1.png')
    expect(prompt).toContain('export the frame as PNG')
    expect(promptWithAttachments('Hi', [])).toBe('Hi')
  })
})

describe('picked elements', () => {
  it('tells the agent which element the message is about', () => {
    const prompt = promptWithAttachments('Make this bigger', [
      {
        kind: 'element',
        path: '.forge/attachments/element-h1-abc.png',
        selector: 'main > div > h1',
        tag: 'h1',
        text: 'Hello from Forge',
        html: '<h1 class="text-6xl">Hello from Forge</h1>'
      }
    ])
    expect(prompt).toContain('Selector: main > div > h1')
    expect(prompt).toContain('Its text: "Hello from Forge"')
    expect(prompt).toContain('.forge/attachments/element-h1-abc.png')
  })
})
