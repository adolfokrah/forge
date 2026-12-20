import { copyFile } from 'fs/promises'
import { basename, extname, join } from 'path'
import { mkdirInProject, projectPath, writeProjectFile } from '../files/safe-write'
import { randomUUID } from 'crypto'
import type { AttachmentInput, AttachmentMime } from '@shared/models'
import { captureSite } from './screenshot'
import { bundleScreen, checkFigFile } from '../figma/figlens'
import type { MotionPick } from '@shared/models'
import { motionPickLine } from '../motion/motion-note'

/** Where a message's attachments are kept, relative to the project. Never committed. */
export const ATTACHMENT_DIR = '.forge/attachments'

/** The extension a known media type gets, whatever the file was called. */
const EXT: Record<string, string> = {
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'image/svg+xml': '.svg',
  'application/pdf': '.pdf'
}

/** Files the agent reads as pictures or pages. */
const VISUAL = /\.(png|jpe?g|webp|gif|svg|pdf)$/i
/** Files the agent can't read as text: it needs a script or a skill for them. */
const BINARY =
  /\.(docx?|xlsx?|pptx?|odt|ods|odp|pages|numbers|key|zip|gz|tgz|tar|7z|rar|mp[34]|mov|webm|wav|m4a|ogg|woff2?|ttf|otf|exe|dmg|bin|sqlite|db)$/i

/** How the agent should open an attached file. */
export function fileHint(name: string): string {
  if (VISUAL.test(name)) return 'open it with the Read tool'
  if (BINARY.test(name))
    return 'a binary file: read it with a script or the matching skill, not as text'
  return 'read it with the Read tool'
}

export type SavedAttachment =
  | { kind: 'file'; name: string; path: string }
  | {
      kind: 'element'
      path: string
      selector: string
      tag: string
      text: string
      html: string
      comment?: string
      frame?: string
      brief?: string
      motion?: MotionPick
    }
  | { kind: 'link'; url: string; screenshot: string | null; figma: boolean }
  | {
      kind: 'figma'
      name: string
      /** Copy of the .fig, so the AI can look closer with figlens. */
      file: string
      /** Folder holding one design bundle per screen. */
      dir: string
      screens: { id: string; name: string; dir: string }[]
    }

export function isFigmaUrl(url: string): boolean {
  try {
    return /(^|\.)figma\.com$/.test(new URL(url).hostname)
  } catch {
    return false
  }
}

/**
 * Keeps only safe characters. A known media type sets the extension; any other file
 * keeps its own (letters and digits only), so the agent can tell what it is.
 */
export function safeFileName(name: string, mime: AttachmentMime): string {
  const base = basename(name)
  const own = extname(base).toLowerCase()
  const ext = EXT[mime] ?? (/^\.[a-z0-9]{1,10}$/.test(own) ? own : '')
  const stem = base
    .replace(extname(base), '')
    .replace(/[^\w.-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
  return `${stem || 'file'}-${randomUUID().slice(0, 6)}${ext}`
}

export async function saveAttachments(
  projectDir: string,
  inputs: AttachmentInput[]
): Promise<SavedAttachment[]> {
  if (!inputs.length) return []
  // Never through a link: the project may be a cloned repo with .forge pointing elsewhere.
  await mkdirInProject(projectDir, ATTACHMENT_DIR)
  const put = (file: string, data: Uint8Array): Promise<void> =>
    writeProjectFile(projectDir, `${ATTACHMENT_DIR}/${file}`, data)

  return Promise.all(
    inputs.map(async (a): Promise<SavedAttachment> => {
      if (a.kind === 'element') {
        const file = `element-${a.tag.replace(/[^a-z0-9]/gi, '')}-${randomUUID().slice(0, 6)}.png`
        await put(file, a.image)
        return {
          kind: 'element',
          path: `${ATTACHMENT_DIR}/${file}`,
          selector: a.selector,
          tag: a.tag,
          text: a.text,
          html: a.html,
          ...(a.comment ? { comment: a.comment } : {}),
          ...(a.frame ? { frame: a.frame } : {}),
          ...(a.brief ? { brief: a.brief } : {}),
          ...(a.motion ? { motion: a.motion } : {})
        }
      }
      if (a.kind === 'figma') {
        await checkFigFile(a.path)
        const stem = safeFileName(a.name, 'image/png').replace(/\.png$/, '')
        const file = `${ATTACHMENT_DIR}/${stem}.fig`
        await copyFile(a.path, await projectPath(projectDir, file))
        const root = `${ATTACHMENT_DIR}/figma-${stem}`
        const screens: { id: string; name: string; dir: string }[] = []
        for (const sc of a.screens) {
          const slug =
            sc.name
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, '-')
              .replace(/^-|-$/g, '')
              .slice(0, 40) || 'screen'
          const dir = `${root}/${slug}-${sc.id.replace(/[^0-9]+/g, '-')}`
          await bundleScreen(join(projectDir, file), sc.id, await mkdirInProject(projectDir, dir))
          screens.push({ id: sc.id, name: sc.name, dir })
        }
        return { kind: 'figma', name: a.name, file, dir: root, screens }
      }
      if (a.kind === 'file') {
        const file = safeFileName(a.name, a.mime)
        await put(file, a.data)
        return { kind: 'file', name: a.name, path: `${ATTACHMENT_DIR}/${file}` }
      }
      // Figma pages need a login, so a screenshot would only show the sign-in screen.
      const figma = isFigmaUrl(a.url)
      if (figma) return { kind: 'link', url: a.url, screenshot: null, figma }
      try {
        const file = `site-${randomUUID().slice(0, 8)}.png`
        await put(file, await captureSite(a.url))
        return { kind: 'link', url: a.url, screenshot: `${ATTACHMENT_DIR}/${file}`, figma }
      } catch {
        return { kind: 'link', url: a.url, screenshot: null, figma }
      }
    })
  )
}

/** Adds the attachments to the prompt so the agent knows where to look. */
export function promptWithAttachments(text: string, saved: SavedAttachment[]): string {
  if (!saved.length) return text
  const lines = saved.map((a) => {
    if (a.kind === 'file') return `- ${a.name}: ${a.path} (${fileHint(a.name)})`
    if (a.kind === 'element' && a.motion) return motionPickLine(a, a.motion)
    if (a.kind === 'element' && a.frame && a.brief)
      return [
        `- Build the Design frame \`.forge/artifacts/frames/${a.frame}.html\` into the real site. Follow the brief in \`${a.brief}\` (what to build, notes, what goes with it). Their message says how.`,
        `  Screenshot of the frame: ${a.path} (open it with the Read tool)`
      ].join('\n')
    // A sketch drawn over a frame: the picture shows the frame with the drawing on top.
    if (a.kind === 'element' && a.frame && a.tag === 'drawing')
      return [
        `- A sketch the user drew over the Design frame \`.forge/artifacts/frames/${a.frame}.html\`: ${a.path} (open it with the Read tool).`,
        "  Turn it into a high-fidelity design in that frame file: boxes are images or cards, scribbles and lines are text, arrows are movement or flow, written words are content or instructions. Follow the layout of the sketch, keep the frame's look (style.css), and leave no sketch marks. Their message may say more."
      ].join('\n')
    // A board component the user wants used (from the Components panel or a frame).
    if (a.kind === 'element' && a.frame && a.tag === 'component')
      return `- The board component \`${a.selector}\` ("${a.text}", file \`.forge/artifacts/components/${a.selector.replace(/^c-/, '')}.html\`)${a.html && a.html !== `<${a.selector}>` ? `, used as \`${a.html.slice(0, 600)}\`` : ''}. In a frame, use it as a tag (\`<${a.selector} …>\`). Their message says where or what to change.`
    // An image from the site the user wants used (dragged or clicked in the Images panel).
    if (a.kind === 'element' && a.frame && a.tag === 'site-image')
      return `- An image to use in the Design frame \`.forge/artifacts/frames/${a.frame}.html\`: \`${a.selector}\` (in a frame, \`public/<path>\` loads as \`__site/<path>\` and \`.forge/artifacts/frames/assets/<name>\` as \`assets/<name>\`). Their message says where.`
    if (a.kind === 'element' && a.frame)
      return [
        a.selector === 'body'
          ? `- The Design frame \`.forge/artifacts/frames/${a.frame}.html\` (a sketch, not the site). Their message is about this frame.`
          : `- An element the user picked in the Design frame \`.forge/artifacts/frames/${a.frame}.html\` (a sketch, not the site). Their message is about this element: change the frame file, not the site, unless they ask to build it.`,
        a.selector === 'body' ? null : `  Selector in the frame: ${a.selector}`,
        a.text && a.selector !== 'body'
          ? `  Its text: "${a.text.replace(/\s+/g, ' ').slice(0, 200)}"`
          : null,
        `  Screenshot: ${a.path} (open it with the Read tool)`,
        a.selector === 'body' ? null : '  Its HTML: ' + a.html.replace(/\n/g, ' ').slice(0, 1500)
      ]
        .filter(Boolean)
        .join('\n')
    if (a.kind === 'element')
      return [
        `- An element the user picked on the live page. Their message is about this element.`,
        a.comment
          ? `  The user's note on it: "${a.comment.replace(/\s+/g, ' ').slice(0, 500)}"`
          : null,
        `  Selector: ${a.selector}`,
        a.text ? `  Its text: "${a.text.replace(/\s+/g, ' ').slice(0, 200)}"` : null,
        `  Screenshot: ${a.path} (open it with the Read tool)`,
        `  HTML on the page (find the matching code in the project):`,
        '  ' + a.html.replace(/\n/g, ' ').slice(0, 1500)
      ]
        .filter(Boolean)
        .join('\n')
    if (a.kind === 'figma')
      return [
        `- Figma design "${a.name}". Build ${a.screens.length === 1 ? 'this screen' : 'these screens'} from it, matching the design closely:`,
        ...a.screens.map(
          (sc) =>
            `  - "${sc.name}": design bundle in ${sc.dir}. Read ${sc.dir}/context.md first, look at the reference picture ${sc.dir}/references/screen.png with the Read tool, then use design/nodes.json (layout, auto-layout, text, colours), design/variables.json, design/fonts.json and the real images and icons in assets/ (see assets.json).`
        ),
        `  The original file is ${a.file}; for a closer look run \`figlens inspect ${a.file} <node id> --depth 3 --full-text --colors\`.`,
        '  Rebuild it as clean, responsive components (not absolutely positioned boxes). Use the fonts it names (load them from Google Fonts when available) and say in your summary which ones were not available.'
      ].join('\n')
    if (a.figma)
      return `- Figma link: ${a.url} (Forge cannot open Figma links yet; if you need the design, ask the user to export the frame as PNG and attach it)`
    return a.screenshot
      ? `- Website: ${a.url}. A screenshot is at ${a.screenshot} (open it with the Read tool); you may also fetch the page.`
      : `- Website: ${a.url} (Forge could not take a screenshot; you may fetch the page).`
  })
  return `${text}\n\nThe user attached these for reference:\n${lines.join('\n')}\nUse them as visual reference. Do not copy text, logos or photos from websites unless the user asks.`
}
