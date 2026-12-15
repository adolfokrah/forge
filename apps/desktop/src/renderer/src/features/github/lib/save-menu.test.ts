import { describe, expect, it } from 'vitest'
import type { ConnectedSync } from '../types'
import { destination, pendingCount, saveStatus, sendAction } from './save-menu'

const sync = (over: Partial<ConnectedSync> = {}): ConnectedSync => ({
  connected: true,
  fullName: 'ama/bakery',
  url: 'https://github.com/ama/bakery',
  branch: 'main',
  ahead: 0,
  behind: 0,
  autoBackup: false,
  mode: 'direct',
  modeChosen: true,
  requiresReview: false,
  review: null,
  ...over
})
const review = {
  number: 4,
  title: 'Menu',
  url: 'u',
  branch: 'forge/menu',
  state: 'open' as const,
  updatedAt: '',
  pending: 2
}

describe('save menu', () => {
  it('counts what waits to go', () => {
    expect(pendingCount(sync({ ahead: 3 }))).toBe(3)
    expect(pendingCount(sync({ ahead: 3, mode: 'review', review }))).toBe(2)
  })
  it('says where changes go', () => {
    expect(destination(sync())).toBe('main')
    expect(destination(sync({ mode: 'review' }))).toBe('Through a review')
  })
  it('sums up how things stand', () => {
    expect(saveStatus(sync({ ahead: 3 })).title).toBe('3 changes not saved yet')
    expect(saveStatus(sync({ behind: 1 })).title).toBe('GitHub has newer changes')
    expect(saveStatus(sync()).title).toBe('Everything is saved on GitHub')
    expect(saveStatus(sync({ mode: 'review', review })).detail).toMatch(/#4/)
  })
  it('names the send row by mode', () => {
    expect(sendAction(sync({ ahead: 1 }))).toEqual({
      title: 'Save to GitHub',
      description: 'Sends your 1 change to main'
    })
    expect(sendAction(sync({ mode: 'review' })).title).toBe('Send for review')
    expect(sendAction(sync({ mode: 'review', review })).title).toBe('Add to review #4')
  })
})
