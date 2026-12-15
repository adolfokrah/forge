// Names and folders for a project's videos.

/** A folder name for a video name: "Launch film!" becomes "launch-film". */
export function videoSlug(name: string): string {
  const slug = name
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48)
    .replace(/-+$/g, '')
  return slug || 'video'
}

/** The slug, or the slug with -2, -3… when a folder already has it. */
export function uniqueVideoId(slug: string, taken: Iterable<string>): string {
  const used = new Set(taken)
  if (!used.has(slug)) return slug
  for (let n = 2; ; n++) if (!used.has(`${slug}-${n}`)) return `${slug}-${n}`
}

/** A name for a video with no name saved: its folder in words ("launch-film-2" → "Launch film 2"). */
export function nameFromId(id: string): string {
  const words = id.replace(/[-_]+/g, ' ').trim()
  return words ? words[0].toUpperCase() + words.slice(1) : 'Video'
}

/** Video folder names Forge accepts from the screen: lower-case letters, digits and dashes. */
export const VIDEO_ID = /^[a-z0-9][a-z0-9-]{0,63}$/

/** A name people typed, tidied: trimmed, one line, at most 80 characters. */
export function cleanVideoName(name: string): string {
  return name.replace(/\s+/g, ' ').trim().slice(0, 80)
}
