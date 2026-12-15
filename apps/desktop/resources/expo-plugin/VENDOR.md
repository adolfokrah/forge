# Expo skills (vendored)

Expo's official AI agent skills, from https://github.com/expo/skills (MIT, see LICENSE),
`plugins/expo` at commit 6ec5639dbb9c75b2e5ee89ff7f0b2c1c0bae9f1f (plugin version 1.17.11).

Forge loads them for mobile app projects only (services/agents/runner.ts). Left out: the
plugin's Expo MCP server config (it needs an Expo sign-in Forge doesn't do) and the files
for other agents and marketplaces.

To update: download `plugins/expo` from a newer commit, copy `.claude-plugin/`, `skills/`
and `LICENSE` here, delete `skills/*/agents/`, and update the commit above.
