// What the AI is told about Forge Motion with each message.

/** The prompt lines for a layer or scene the person selected in the Motion editor. */
export function motionPickLine(
  el: { path: string; selector: string; tag: string; text: string; html: string },
  pick: { video: string; file: string; time: number }
): string {
  const text = el.text.replace(/\s+/g, ' ').trim().slice(0, 200)
  return [
    `- A ${el.tag === 'scene' ? 'scene' : 'layer'} the person selected in the Motion editor, in the video .forge/motion/${pick.video}/ (file ${pick.file}, at ${pick.time}s). Their message is about it: change it in that video's files.`,
    el.selector ? `  Element: ${el.selector}` : null,
    text ? `  Its text: "${text}"` : null,
    el.html ? `  What it is: ${el.html.slice(0, 600)}` : null,
    `  Picture of it: ${el.path} (open it with the Read tool)`
  ]
    .filter(Boolean)
    .join('\n')
}

/** With every message: videos have a home and a skill, whichever tab the person is on. */
export const MOTION_NOTE =
  'Forge Motion: for any video, motion graphic, launch or promo film, social clip, explainer, animated title or anything else meant to play as a video, follow the forge-motion skill. Videos live in .forge/motion/<video-folder>/ and Forge shows them in its Motion tab. When you made or changed a video and the person is not in the Motion tab, end your reply with `[video:<video-folder>]` alone on its own line (one per video): Forge shows it as a card that opens it.'

/**
 * Added while the Motion tab is open: which video the person has open (if any), where the
 * video tool's own guides are, and the site's preview address to capture from.
 */
export function motionTurnNote({
  video,
  skillsDir,
  previewUrl
}: {
  video: string | null
  skillsDir: string
  previewUrl: string | null
}): string {
  const here =
    'They are in the Motion tab and see the video change, so add no [video:…] line for it.'
  const open = video
    ? `The person has the video in .forge/motion/${video}/ open in the Motion editor right now: "this video", "it" and changes they ask for mean that one, unless they ask for a new video.`
    : 'The person is in the Motion tab with no video open: a request for a video makes a new folder in .forge/motion/.'
  const guides = `The video tool's guides are in ${skillsDir} (hyperframes/SKILL.md first).`
  const site = previewUrl ? ` The site's live preview is at ${previewUrl}.` : ''
  return `${open} ${here} ${guides}${site}`
}
