import { describe, expect, it } from 'vitest'
import type { ModelOption } from '@shared/models'
import { currentModel } from './models'

const m = (id: string, extra: Partial<ModelOption> = {}): ModelOption => ({
  id,
  label: id,
  family: id,
  agent: 'a',
  available: true,
  note: null,
  ...extra
})

describe('the model to use', () => {
  it('keeps the pick, else skips the free fallback when another AI has a model', () => {
    const options = [m('free', { fallback: true }), m('sonnet')]
    expect(currentModel(options, 'free')?.id).toBe('free')
    expect(currentModel(options, null)?.id).toBe('sonnet')
    expect(currentModel([m('free', { fallback: true })], null)?.id).toBe('free')
  })
})
