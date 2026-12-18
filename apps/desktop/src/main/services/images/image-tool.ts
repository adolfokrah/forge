import { readFile } from 'fs/promises'
import { getProject } from '../projects/store'
import { getPermissionLevel } from '../settings/permissions'
import { getUserEnv } from '../agents/shell-env'
import { projectPath } from '../files/safe-write'
import { allowed } from '../browser/permission'
import { ToolError, type ToolResult } from '../browser/tool-error'
import { DEFAULT_IMAGE_MODEL } from './image-request'
import { makeImage } from './make-image'
import { openRouterKey } from './openrouter-key'
import { imageModelFor } from './run-image-model'

// make_image, for every AI (on Forge's own MCP server): a picture from an OpenRouter
// image model, saved in the project, shown in the chat, and shown to the AI too.

/** Makes a picture for the project. In "Always ask" it asks first: it spends credit. */
export async function makeImageTool(
  projectId: string,
  args: { prompt?: string; references?: string[]; path?: string }
): Promise<ToolResult> {
  const prompt = args.prompt?.trim()
  if (!prompt) throw new ToolError('Say what the picture shows (prompt).')
  const key = await openRouterKey(await getUserEnv())
  if (!key)
    throw new ToolError(
      'Making pictures needs OpenRouter. Ask the person to connect it in Settings › AI › OpenCode › Connect a provider › OpenRouter, then try again.'
    )
  const model = imageModelFor(projectId) ?? DEFAULT_IMAGE_MODEL
  if (
    getPermissionLevel(projectId) === 'ask' &&
    !(await allowed(
      projectId,
      'Make a picture with OpenRouter?',
      `Uses your OpenRouter credit (${model}): “${prompt.slice(0, 120)}”`
    ))
  )
    throw new ToolError('The person said no to making a picture.')
  const project = await getProject(projectId)
  const path = await makeImage({
    projectDir: project.path,
    prompt,
    references: args.references ?? [],
    path: args.path,
    model,
    key
  }).catch((e: Error) => {
    throw new ToolError(`OpenRouter couldn’t make it: ${e.message}`)
  })
  const data = (await readFile(await projectPath(project.path, path))).toString('base64')
  return {
    text: `Saved the picture at ${path}; it shows in the chat by itself. Use it in the site from there, or move it where the site needs it.`,
    image: {
      data,
      mimeType: path.endsWith('.jpg')
        ? 'image/jpeg'
        : path.endsWith('.webp')
          ? 'image/webp'
          : 'image/png'
    }
  }
}
