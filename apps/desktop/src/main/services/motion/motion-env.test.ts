import { describe, expect, it } from 'vitest'
import { delimiter } from 'path'
import { motionEnv, nodeAtLeast } from './motion-env'

describe('motionEnv', () => {
  const tools = { cli: '/rt/node_modules/.bin/hyperframes', configDir: '/rt/config' }

  it('puts the tool first on PATH and turns off usage data and updates', () => {
    const env = motionEnv({ PATH: '/usr/bin', HOME: '/h' }, tools)
    expect(env.PATH).toBe(['/rt/node_modules/.bin', '/usr/bin'].join(delimiter))
    expect(env.HYPERFRAMES_NO_TELEMETRY).toBe('1')
    expect(env.DO_NOT_TRACK).toBe('1')
    expect(env.HYPERFRAMES_NO_UPDATE_CHECK).toBe('1')
    expect(env.HYPERFRAMES_CONFIG_DIR).toBe('/rt/config')
    expect(env.HOME).toBe('/h')
  })

  it("names Forge's FFmpeg only when Forge installed it", () => {
    expect(motionEnv({}, tools).HYPERFRAMES_FFMPEG_PATH).toBeUndefined()
    const env = motionEnv({}, { ...tools, ffmpeg: '/f/ffmpeg', ffprobe: '/f/ffprobe' })
    expect(env.HYPERFRAMES_FFMPEG_PATH).toBe('/f/ffmpeg')
    expect(env.HYPERFRAMES_FFPROBE_PATH).toBe('/f/ffprobe')
  })
})

describe('nodeAtLeast', () => {
  it('compares major and minor versions', () => {
    expect(nodeAtLeast('v22.19.0', [22, 19])).toBe(true)
    expect(nodeAtLeast('v22.18.1', [22, 19])).toBe(false)
    expect(nodeAtLeast('v24.1.0', [22, 19])).toBe(true)
    expect(nodeAtLeast('v20.19.0', [22, 19])).toBe(false)
    expect(nodeAtLeast('nope', [22, 19])).toBe(false)
  })
})
