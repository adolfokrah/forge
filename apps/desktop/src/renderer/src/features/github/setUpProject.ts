import type { PreviewStatus } from '@shared/models'
import { useChat } from '@renderer/stores/chat'
import { useProjects } from '@renderer/stores/projects'
import { onAgentEvent } from '@renderer/queries/agents'
import { onPreviewStatus } from '@renderer/queries/preview'

const ATTEMPTS = 3

function agentDone(projectId: string): Promise<boolean> {
  return new Promise((resolve) => {
    const off = onAgentEvent(({ projectId: id, event }) => {
      if (id !== projectId || event.type !== 'done') return
      off()
      resolve(event.ok)
    })
  })
}

/** Waits for the preview to come up or fail after the AI's turn. */
function previewSettled(projectId: string, timeoutMs = 180_000): Promise<PreviewStatus> {
  return new Promise((resolve) => {
    const finish = (s: PreviewStatus): void => {
      clearTimeout(timer)
      off()
      resolve(s)
    }
    const timer = setTimeout(
      () => finish({ state: 'failed', message: 'The preview took too long to start.' }),
      timeoutMs
    )
    const off = onPreviewStatus(({ projectId: id, status }) => {
      if (id === projectId && (status.state === 'running' || status.state === 'failed'))
        finish(status)
    })
  })
}

/**
 * A project just opened from GitHub: the AI works out how to install and start
 * it. If the preview then fails, the AI gets what the preview printed and tries
 * again, a couple of times.
 */
export async function setUpProject(projectId: string, modelId: string): Promise<void> {
  const chat = useChat.getState()
  await chat.loadProject(projectId)
  let prompt = 'Get this project running so I can see the preview.'
  for (let i = 0; i < ATTEMPTS; i++) {
    const done = agentDone(projectId)
    const settled = previewSettled(projectId)
    await useChat.getState().send(projectId, prompt, modelId)
    if (!(await done)) return
    const status = await settled
    if (status.state === 'running') return
    const logs = (useProjects.getState().logs[projectId] ?? []).slice(-40).join('\n')
    prompt = [
      'The preview did not start. This is what it printed:',
      '```',
      logs || (status.state === 'failed' ? status.message : 'Nothing.'),
      '```',
      'Please fix it.'
    ].join('\n')
  }
}
