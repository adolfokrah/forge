import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { PreviewTabs } from './PreviewTabs'

const site = {
  id: 1,
  site: true,
  title: 'Home',
  url: 'http://localhost:5173/',
  loading: false
}

describe('the preview tab strip', () => {
  it('shows the site tab and the new-tab button', () => {
    const html = renderToStaticMarkup(<PreviewTabs tabs={[site]} active={1} />)
    expect(html).toContain('role="tablist"')
    expect(html).toContain('Home')
    expect(html).toContain('New tab')
    expect(html).toContain('aria-selected="true"')
    expect(html).not.toContain('Close tab')
  })
})
