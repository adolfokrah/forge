import { describe, expect, it, vi } from 'vitest'

vi.mock('./screenshot', () => ({ captureSite: vi.fn() }))
const { fileHint, isFigmaUrl, promptWithAttachments, safeFileName } = await import('./save')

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

  it("includes the person's note about an element", () => {
    const prompt = promptWithAttachments('Fix these', [
      {
        kind: 'element',
        path: '.forge/attachments/element-button-abc.png',
        selector: 'main > button',
        tag: 'button',
        text: 'Buy',
        html: '<button>Buy</button>',
        comment: 'Make this\nbigger'
      }
    ])
    expect(prompt).toContain('The user\'s note on it: "Make this bigger"')
  })
})

describe('files of any kind', () => {
  it('keeps a file’s own extension when its type is not a known one', () => {
    expect(
      safeFileName(
        'Q3 report.docx',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      )
    ).toMatch(/^Q3-report-[0-9a-f]{6}\.docx$/)
    expect(safeFileName('data.csv', 'text/csv')).toMatch(/^data-[0-9a-f]{6}\.csv$/)
    expect(safeFileName('notes', 'application/octet-stream')).toMatch(/^notes-[0-9a-f]{6}$/)
    expect(safeFileName('odd.<script>', 'application/octet-stream')).toMatch(/^odd-[0-9a-f]{6}$/)
  })

  it('tells the agent how to open each kind of file', () => {
    expect(fileHint('hero.png')).toBe('open it with the Read tool')
    expect(fileHint('brief.pdf')).toBe('open it with the Read tool')
    expect(fileHint('copy.md')).toBe('read it with the Read tool')
    expect(fileHint('prices.csv')).toBe('read it with the Read tool')
    expect(fileHint('deck.pptx')).toContain('binary file')
    expect(fileHint('site.zip')).toContain('binary file')
    const prompt = promptWithAttachments('Use this', [
      { kind: 'file', name: 'deck.pptx', path: '.forge/attachments/deck-1a2b3c.pptx' }
    ])
    expect(prompt).toContain('deck.pptx: .forge/attachments/deck-1a2b3c.pptx (a binary file')
  })
})
