import { describe, expect, it } from 'vitest'
import { splitPhoneLogs } from './phone-logs'

describe('splitPhoneLogs', () => {
  it('sorts the phone’s console lines from the server’s', () => {
    const { server, phone } = splitPhoneLogs([
      '$ npx expo start --port 8081 --host lan',
      'Starting Metro Bundler',
      'iOS Bundled 812ms node_modules/expo-router/entry.js (1022 modules)',
      ' LOG  hello from the phone',
      'iOS  WARN  Something looks off',
      'Android  ERROR  Boom',
      '    at App (src/app/index.tsx:4:9)',
      'Logs for your project will appear below.'
    ])
    expect(phone).toEqual([
      ' LOG  hello from the phone',
      'iOS  WARN  Something looks off',
      'Android  ERROR  Boom',
      '    at App (src/app/index.tsx:4:9)'
    ])
    expect(server).toEqual([
      '$ npx expo start --port 8081 --host lan',
      'Starting Metro Bundler',
      'iOS Bundled 812ms node_modules/expo-router/entry.js (1022 modules)',
      'Logs for your project will appear below.'
    ])
  })

  it('drops terminal colours', () => {
    expect(splitPhoneLogs(['\u001b[7m\u001b[1m LOG \u001b[22m\u001b[27m hi']).phone).toEqual([
      ' LOG  hi'
    ])
  })
})
