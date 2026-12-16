// Motion clip: ask for a launch video, watch Forge work through it, open it from its card,
// point at the title in the player and change it.
import type { SceneScript } from './timeline'

/** When things happen in the Motion clip (script seconds; it plays slower, see PACE). */
export const MOTION = {
  prompt: 'Make a 20-second launch video for our new sourdough',
  typing: [1.8, 4.8],
  sent: 5.4,
  todos: [
    { at: 5.7, text: 'Write the script' },
    { at: 6.8, text: 'Choose the music' },
    { at: 7.9, text: 'Animate the scenes' },
    { at: 9.1, text: 'Render a preview' }
  ],
  todosDone: 10.5,
  reply: 10.7,
  /** The video card under the reply, and the click that opens Motion. */
  card: 11.4,
  opened: 12.8,
  /** The video starts playing, and starts again once changed. */
  plays: [13.1, 25.6],
  /** Pointing at the title in the player, then asking. */
  picked: 20.2,
  change: 'Make the title gold',
  changeTyping: [21.6, 23.2],
  changeSent: 23.6,
  changeSteps: [{ at: 23.9, label: 'Gold title', added: 3 }],
  changeDone: 25,
  changeReply: 25.2,
  replies: {
    made: 'Your launch video is ready: 20 seconds, with music.',
    changed: 'Done. The title is gold now.'
  },
  /** The video's length (seconds), as Motion shows it. */
  length: 20
} as const

/** The video's scenes: when each starts (seconds into the video) and what it says. */
export const VIDEO_SCENES = [
  { at: 0, title: 'Crumb & Co.', sub: 'Bakery · Osu' },
  { at: 5, title: 'Our new sourdough', sub: 'Thirty-six hours in the making' },
  { at: 10, title: 'Dark crust. Open crumb.', sub: 'Baked before sunrise' },
  { at: 15, title: 'Fresh every single morning.', sub: 'Order ahead at crumb.co' }
] as const

/** The player at `t`: whether it plays, how far into the video, and whether the title is gold. */
export function motionVideoAt(t: number): { playing: boolean; v: number; gold: boolean } {
  const [first, again] = MOTION.plays
  const start = t >= again ? again : first
  return {
    playing: t >= first,
    v: t >= first ? (t - start) % MOTION.length : 0,
    gold: t >= MOTION.changeDone
  }
}

/** The scene showing `v` seconds into the video, and how far into it (0 to 1). */
export function videoSceneAt(v: number): { index: number; progress: number } {
  let index = 0
  VIDEO_SCENES.forEach((s, i) => {
    if (v >= s.at) index = i
  })
  const end = VIDEO_SCENES[index + 1]?.at ?? MOTION.length
  const start = VIDEO_SCENES[index].at
  return { index, progress: (v - start) / (end - start) }
}

export const MOTION_SCRIPT: SceneScript = {
  camera: [
    { at: 0, to: null, zoom: 1 },
    { at: 0.8, to: null, zoom: 1 },
    { at: 1.6, to: 'composer', zoom: 1.5 },
    { at: 5.4, to: 'composer', zoom: 1.5 },
    { at: 5.9, to: null, zoom: 1 },
    { at: 11.6, to: null, zoom: 1 },
    { at: 12.1, to: 'video-card', zoom: 1.5 },
    { at: 12.8, to: 'video-card', zoom: 1.5 },
    { at: 13.2, to: null, zoom: 1 },
    { at: 13.8, to: 'motion-player', zoom: 1.4 },
    { at: 19.4, to: 'motion-player', zoom: 1.4 },
    { at: 19.8, to: 'motion-title', zoom: 2 },
    { at: 20.4, to: 'motion-title', zoom: 2 },
    { at: 20.8, to: null, zoom: 1 },
    { at: 21.4, to: 'composer', zoom: 2 },
    { at: 23.6, to: 'composer', zoom: 2 },
    { at: 24.1, to: null, zoom: 1 },
    { at: 25.4, to: null, zoom: 1 },
    { at: 26, to: 'motion-player', zoom: 1.4 },
    { at: 29, to: 'motion-player', zoom: 1.4 },
    { at: 29.6, to: null, zoom: 1 }
  ],
  cursor: [
    { at: 0, to: { x: 900, y: 560 } },
    { at: 0.8, to: { x: 900, y: 560 } },
    { at: 1.6, to: 'composer' },
    { at: 4.8, to: 'composer' },
    { at: 5.2, to: 'send' },
    { at: 5.9, to: { x: 900, y: 420 } },
    { at: 11.6, to: { x: 900, y: 420 } },
    { at: 12.3, to: 'video-card' },
    { at: 12.9, to: 'video-card' },
    { at: 13.8, to: { x: 820, y: 560 } },
    { at: 19.6, to: 'motion-title' },
    { at: 20.8, to: 'motion-title' },
    { at: 21.4, to: 'composer' },
    { at: 23.2, to: 'composer' },
    { at: 23.5, to: 'send' },
    { at: 24.2, to: { x: 600, y: 420 } },
    { at: 25.4, to: { x: 600, y: 420 } },
    { at: 26.2, to: { x: 820, y: 560 } },
    { at: 29.6, to: { x: 900, y: 560 } }
  ],
  clicks: [1.6, 5.4, 12.8, 20.2, 21.4, 23.6],
  chapters: [
    { at: 0, label: 'Ask for a video' },
    { at: 5.4, label: 'Watch it work' },
    { at: 11.4, label: 'Open it in Motion' },
    { at: 19.6, label: 'Point and ask' },
    { at: 25.4, label: 'Watch it again' }
  ],
  // From when the camera has eased out after each request until its reply is done.
  streaming: [
    [5.9, 11.4],
    [24.1, 25.4]
  ]
}
