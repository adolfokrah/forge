import { mkdtemp, readFile } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'
import { describe, expect, it } from 'vitest'
import type { Turn } from '@forge/harness'
import {
  configuredMcpServers,
  opencodeEnv,
  opencodeToolName,
  permissionRules,
  runConfig
} from './config'

describe('OpenCode’s settings for a Forge run', () => {
  it('names MCP tools the way OpenCode does', () => {
    expect(opencodeToolName('mcp__forge-browser__look')).toBe('forge-browser_look')
    expect(opencodeToolName('mcp__neon__list.projects')).toBe('neon_list_projects')
    expect(opencodeToolName('Bash(ls:*)')).toBeNull()
  })

  it('asks before everything but looking, editing and Forge’s safe tools', () => {
    const rules = permissionRules([])
    expect(Object.keys(rules)[0]).toBe('*')
    expect(rules['*']).toBe('ask')
    expect(rules.read).toMatchObject({ '*': 'allow', '*.env': 'ask' })
    expect(rules.question).toBe('deny')
  })

  it('finds the person’s own MCP servers in a JSONC config', () => {
    const jsonc = `{
      // mine
      "$schema": "https://opencode.ai/config.json",
      "mcp": { "linear": { "type": "remote", "url": "https://mcp.linear.app" }, },
    }`
    expect(configuredMcpServers(jsonc)).toEqual(['linear'])
    expect(configuredMcpServers('not json')).toEqual([])
  })

  it('asks before commands and web pages, turns the person’s servers off, and never shares', () => {
    const config = runConfig({
      instructionsFile: '/i.md',
      skills: ['/s'],
      userServers: ['linear'],
      alwaysTools: ['mcp__forge-browser__look', 'mcp__neon__list.projects']
    })
    expect(config).toMatchObject({
      instructions: ['/i.md'],
      skills: ['/s'],
      permission: {
        '*': 'ask',
        bash: 'ask',
        webfetch: 'ask',
        edit: 'allow',
        'forge-browser_look': 'allow',
        neon_list_projects: 'allow'
      },
      mcp: { linear: { enabled: false } },
      share: 'disabled'
    })
  })

  it('keeps the project’s own OpenCode config out, and writes the instructions to a file', async () => {
    const dataDir = await mkdtemp(join(tmpdir(), 'forge-opencode-'))
    const env = await opencodeEnv(
      {
        instructions: 'Follow the house rules.',
        tools: { skillRoots: ['/skills'], pluginDirs: [], mcp: [], alwaysTools: [] },
        forgePluginDir: '/forge'
      } as unknown as Turn,
      { XDG_CONFIG_HOME: dataDir },
      dataDir
    )
    expect(env.OPENCODE_DISABLE_PROJECT_CONFIG).toBe('1')
    expect(env.OPENCODE_PURE).toBe('1')
    const config = JSON.parse(env.OPENCODE_CONFIG_CONTENT)
    expect(config.skills).toEqual(['/skills', join('/forge', 'skills')])
    expect(await readFile(config.instructions[0], 'utf-8')).toBe('Follow the house rules.')
  })
})
