import { describe, expect, it } from 'vitest'
import { permissionHeading } from './permission'

describe('permissionHeading', () => {
  it('says what the AI wants to do', () => {
    expect(permissionHeading('Added a package')).toBe('The AI wants to run a command')
    expect(permissionHeading('Ran a command')).toBe('The AI wants to run a command')
    expect(permissionHeading('Read a web page')).toBe('The AI wants to open a web page')
    expect(permissionHeading('Updated the styles')).toBe('The AI wants to change a file')
    expect(permissionHeading('Used something')).toBe('The AI needs your OK')
  })
})
