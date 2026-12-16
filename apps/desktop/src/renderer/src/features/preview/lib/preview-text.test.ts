import { describe, expect, it } from 'vitest'
import { addressParts, approvalLines, hostOrUrl, pickCountText, pickedNote } from './preview-text'

describe('pickedNote', () => {
  it('reads naturally for one part or several', () => {
    expect(pickedNote(1)).toBe('Added to your message. Now say what to change.')
    expect(pickedNote(3)).toBe('Added 3 parts to your message. Now say what to change.')
  })
})

describe('addressParts', () => {
  it('splits the host from the page', () => {
    expect(addressParts('http://localhost:5173/', '/about')).toEqual({
      host: 'localhost',
      path: '/about'
    })
    expect(addressParts(null, 'about')).toEqual({ host: '', path: '/about' })
  })
})

describe('pickCountText', () => {
  it('counts what is selected', () => {
    expect(pickCountText(0)).toBe('Click the parts you want to change')
    expect(pickCountText(2)).toBe('2 selected · click one again to unselect it')
  })
})

describe('approvalLines', () => {
  it('lists install, start, the mobile app and scripts', () => {
    expect(
      approvalLines({
        fingerprint: 'f',
        install: 'npm i',
        start: null,
        phone: null,
        also: {},
        scripts: { dev: 'vite' },
        files: []
      })
    ).toEqual(['Install: npm i', 'Script "dev": vite'])
    expect(
      approvalLines({
        fingerprint: 'f',
        install: null,
        start: 'vite',
        phone: 'expo start',
        also: { Worker: 'node worker.js' },
        scripts: {},
        files: []
      })
    ).toEqual(['Start: vite', 'Mobile app: expo start', 'Worker: node worker.js'])
  })
})

describe('hostOrUrl', () => {
  it('shows the host, or the address as it is', () => {
    expect(hostOrUrl('https://pay.stripe.com/c/1')).toBe('pay.stripe.com')
    expect(hostOrUrl('not a url')).toBe('not a url')
  })
})
