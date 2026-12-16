import { describe, expect, it } from 'vitest'
import { phonePageHtml } from './phone-page-html'

describe('the phone page', () => {
  it('shows the QR code and the steps', () => {
    const html = phonePageHtml({
      qr: 'data:image/svg+xml;base64,AA',
      url: 'exp://10.0.0.2:8081',
      error: null
    })
    expect(html).toContain('<img src="data:image/svg+xml;base64,AA"')
    expect(html).toContain('Install Expo Go')
    expect(html).not.toContain('http-equiv="refresh"')
  })

  it('says why there is no code, escaped, and checks again soon', () => {
    const html = phonePageHtml({ qr: null, url: null, error: 'No <b>Wi-Fi</b>' })
    expect(html).toContain('No &#60;b&#62;Wi-Fi&#60;/b&#62;')
    expect(html).toContain('http-equiv="refresh"')
  })
})
