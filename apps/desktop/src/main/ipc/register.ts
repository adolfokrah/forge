import { onlyFromApp } from '../app/security'
import { registerAppHandlers } from './app-handlers'
import { registerAgentHandlers } from './agent-handlers'
import { registerProjectHandlers } from './project-handlers'
import { registerChatHandlers } from './chat-handlers'
import { registerFileHandlers } from './file-handlers'
import { registerHistoryHandlers } from './history-handlers'
import { registerArtifactsHandlers } from './artifacts-handlers'
import { registerSettingsHandlers } from './settings-handlers'
import { registerSetupHandlers } from './setup-handlers'
import { registerGitHubHandlers } from './github-handlers'
import { registerConnectorHandlers } from './connector-handlers'
import { registerCustomMcpHandlers } from './custom-mcp-handlers'
import { registerHostingHandlers } from './hosting-handlers'
import { registerMotionHandlers } from './motion-handlers'
import { registerVoiceHandlers } from './voice-handlers'
import { registerTerminalHandlers } from './terminal-handlers'

/** Registers every IPC handler, each one only answering Forge's own page. */
export function registerHandlers(): void {
  onlyFromApp()
  registerAppHandlers()
  registerAgentHandlers()
  registerProjectHandlers()
  registerChatHandlers()
  registerFileHandlers()
  registerHistoryHandlers()
  registerArtifactsHandlers()
  registerSettingsHandlers()
  registerSetupHandlers()
  registerGitHubHandlers()
  registerConnectorHandlers()
  registerCustomMcpHandlers()
  registerHostingHandlers()
  registerMotionHandlers()
  registerVoiceHandlers()
  registerTerminalHandlers()
}
