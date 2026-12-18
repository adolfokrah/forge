import { describe, expect, it } from 'vitest'
import { mergePrompt } from './merge-prompt'

describe('the message that hands a clash with GitHub to the AI', () => {
  const prompt = mergePrompt('main', ['.gitignore', 'tsconfig.web.tsbuildinfo'])

  it('has the AI merge and commit with git, naming the files likely to clash', () => {
    expect(prompt).toContain('git merge --no-edit origin/main')
    expect(prompt).toContain('.gitignore, tsconfig.web.tsbuildinfo')
    expect(prompt).toContain('git show origin/main:<file>')
    expect(prompt).toContain('git commit --no-edit')
  })

  it('leaves uploading to Forge and rules out commands that lose work', () => {
    expect(prompt).toMatch(/Never push/)
    expect(prompt).toContain('git reset --hard')
  })
})
