import { describe, expect, it } from 'vitest'
import type { ArtifactFrame } from '@shared/models'
import { buildChoices, defaultAsk, defaultBuildAs } from './build-as'

const frame = (over: Partial<ArtifactFrame>): ArtifactFrame =>
  ({ id: 'a', name: 'Hero', size: 'desktop', x: 0, y: 0, ...over }) as ArtifactFrame

describe('what Build this can make', () => {
  it('offers what the project runs, and always a video', () => {
    expect(buildChoices('web', { website: true, phone: false })).toEqual(['site', 'video'])
    expect(buildChoices('mobile', { website: false, phone: true })).toEqual(['app', 'video'])
    expect(buildChoices('mobile', { website: true, phone: true })).toEqual(['site', 'app', 'video'])
    // A desktop app's screens are built like a site's.
    expect(buildChoices('desktop', { website: false, phone: false })).toEqual(['site', 'video'])
    // A design project grows a website from its frames.
    expect(buildChoices('design', { website: true, phone: false })).toEqual(['site', 'video'])
  })

  it('starts a video project on Video, others on their first choice', () => {
    expect(defaultBuildAs('motion', ['site', 'video'])).toBe('video')
    expect(defaultBuildAs('mobile', ['app', 'video'])).toBe('app')
    expect(defaultBuildAs('web', ['site', 'video'])).toBe('site')
  })

  it('words the request for the choice, with several frames in board order', () => {
    const two = [frame({ name: 'Pricing', y: 900 }), frame({ id: 'b', name: 'Hero', y: 0 })]
    expect(defaultAsk('video', two)).toBe(
      'Make a short video from these, one scene each, in this order: Hero, Pricing.'
    )
    expect(defaultAsk('app', [frame({})])).toBe('Build this as a screen of the mobile app.')
    expect(defaultAsk('site', [frame({ size: 'section' })])).toMatch(/Home page/)
  })
})
