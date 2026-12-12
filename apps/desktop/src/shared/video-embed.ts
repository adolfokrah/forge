// Videos from the web the chat can play: YouTube and Vimeo through their embed players,
// and direct video files. Shared: the chat builds the embed addresses, and the main
// process lets exactly these load in a frame (app/window.ts).

/** The embed players the chat may load. */
export const EMBED_ORIGINS = ['https://www.youtube-nocookie.com', 'https://player.vimeo.com']

const YOUTUBE_ID = /^[\w-]{11}$/

function youtubeId(u: URL): string | null {
  const host = u.hostname.replace(/^(www\.|m\.|music\.)/, '')
  let id: string | null = null
  if (host === 'youtu.be') id = u.pathname.slice(1).split('/')[0]
  else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    const [, kind, rest] = u.pathname.split('/')
    if (kind === 'watch') id = u.searchParams.get('v')
    else if (kind === 'embed' || kind === 'shorts' || kind === 'live') id = rest ?? null
  }
  return id && YOUTUBE_ID.test(id) ? id : null
}

/** Seconds from `t=1m30s`, `t=90` or `start=90`, or 0. */
function startSeconds(u: URL): number {
  const t = u.searchParams.get('t') ?? u.searchParams.get('start') ?? ''
  const m = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/.exec(t)
  if (!t || !m) return 0
  return Number(m[1] ?? 0) * 3600 + Number(m[2] ?? 0) * 60 + Number(m[3] ?? 0)
}

/** The embed player address for a YouTube or Vimeo link, or null for anything else. */
export function videoEmbedUrl(url: string): string | null {
  let u: URL
  try {
    u = new URL(url)
  } catch {
    return null
  }
  if (u.protocol !== 'https:') return null
  const yt = youtubeId(u)
  if (yt) {
    const start = startSeconds(u)
    return `https://www.youtube-nocookie.com/embed/${yt}${start ? `?start=${start}` : ''}`
  }
  const host = u.hostname.replace(/^www\./, '')
  const vimeo =
    host === 'vimeo.com'
      ? /^\/(\d+)(?:\/|$)/.exec(u.pathname)?.[1]
      : host === 'player.vimeo.com'
        ? /^\/video\/(\d+)(?:\/|$)/.exec(u.pathname)?.[1]
        : undefined
  return vimeo ? `https://player.vimeo.com/video/${vimeo}` : null
}

/** Whether a frame address is one of the embed players (and nothing else on those sites). */
export function isVideoEmbed(url: string): boolean {
  try {
    const u = new URL(url)
    return (
      (u.origin === EMBED_ORIGINS[0] && /^\/embed\/[\w-]{11}$/.test(u.pathname)) ||
      (u.origin === EMBED_ORIGINS[1] && /^\/video\/\d+$/.test(u.pathname))
    )
  } catch {
    return false
  }
}

/** A direct link to a video or sound file on the web (played by the browser's own player). */
export function webMediaFile(url: string): 'video' | 'audio' | null {
  try {
    const u = new URL(url)
    if (u.protocol !== 'https:') return null
    if (/\.(mp4|webm|mov|m4v)$/i.test(u.pathname)) return 'video'
    return /\.(mp3|wav|m4a|ogg|aac|flac)$/i.test(u.pathname) ? 'audio' : null
  } catch {
    return null
  }
}
