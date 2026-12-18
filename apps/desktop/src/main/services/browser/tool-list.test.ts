import { beforeEach, describe, expect, it, vi } from 'vitest'

const calls: unknown[][] = []
const record =
  (name: string) =>
  async (...args: unknown[]): Promise<{ text: string }> => {
    calls.push([name, ...args])
    return { text: name }
  }
vi.mock('./tools', () => ({
  click: record('click'),
  type: record('type'),
  press: record('press'),
  scroll: record('scroll'),
  go: record('go'),
  resize: record('resize'),
  logs: record('logs'),
  tabs: record('tabs'),
  openTabAt: record('openTabAt'),
  showTab: record('showTab'),
  closeTabAt: record('closeTabAt')
}))
vi.mock('./actions', () => ({
  snapshot: record('snapshot'),
  screenshot: record('screenshot'),
  selectOption: record('selectOption'),
  hover: record('hover'),
  drag: record('drag'),
  upload: record('upload'),
  waitFor: record('waitFor'),
  handleDialog: record('handleDialog'),
  navigate: record('navigate'),
  network: record('network')
}))
const { TOOLS } = await import('./tool-list')
const run = (name: string, args: Record<string, unknown>): Promise<unknown> =>
  TOOLS.find((t) => t.name === name)!.run('p', args)

describe('the standard browser tools', () => {
  beforeEach(() => {
    calls.length = 0
  })

  it('are named like Playwright MCP’s, each once, beside run_server, make_image, GitHub’s and hosting’s', () => {
    const names = TOOLS.map((t) => t.name)
    expect(new Set(names).size).toBe(names.length)
    expect(
      names
        .filter((n) => n !== 'run_server' && n !== 'make_image')
        .every((n) => /^(browser|github|site|domain)_[a-z_]+$/.test(n))
    ).toBe(true)
    expect(names).toContain('run_server')
    expect(names).toContain('make_image')
    expect(names).toEqual(
      expect.arrayContaining(['github_pull', 'github_push', 'github_open_review'])
    )
    expect(names).toEqual(
      expect.arrayContaining(['site_status', 'site_publish', 'domain_connect', 'domain_check'])
    )
  })

  it('takes element numbers as 12, "12" or "e12"', async () => {
    await run('browser_click', { ref: 'e12' })
    await run('browser_click', { ref: '7', doubleClick: true })
    await run('browser_hover', { ref: 3 })
    expect(calls).toEqual([
      ['click', 'p', 12, undefined, 1],
      ['click', 'p', 7, undefined, 2],
      ['hover', 'p', 3]
    ])
  })

  it('routes browser_tabs by its action', async () => {
    await run('browser_tabs', { action: 'list' })
    await run('browser_tabs', { action: 'new', url: 'https://stripe.com' })
    await run('browser_tabs', { action: 'select', index: 2 })
    await run('browser_tabs', { action: 'close', index: 2 })
    expect(calls.map((c) => c[0])).toEqual(['tabs', 'openTabAt', 'showTab', 'closeTabAt'])
    expect(calls[1][2]).toBe('https://stripe.com')
  })

  it('fills a form field by field, skipping bad numbers', async () => {
    await run('browser_fill_form', {
      fields: [
        { ref: 1, value: 'Ama' },
        { ref: 'x', value: 'skip' },
        { ref: 'e2', value: 'ama@example.com' }
      ]
    })
    expect(calls).toEqual([
      ['type', 'p', 1, 'Ama', { clear: true, submit: false }],
      ['type', 'p', 2, 'ama@example.com', { clear: true, submit: false }]
    ])
  })

  it('passes the rest through', async () => {
    await run('browser_select_option', { ref: 4, values: ['Large', 3] })
    await run('browser_wait_for', { text: 'Paid', time: 5 })
    await run('browser_handle_dialog', { accept: false })
    await run('browser_navigate_back', {})
    expect(calls).toEqual([
      ['selectOption', 'p', 4, ['Large']],
      ['waitFor', 'p', { text: 'Paid', textGone: undefined, time: 5 }],
      ['handleDialog', 'p', false, ''],
      ['go', 'p', 'back']
    ])
  })
})
