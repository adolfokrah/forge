// Deciding whether a rendered file still carries the video tool's tags, and the FFmpeg
// arguments that copy it without them.

/** Whether ffprobe's JSON (format tags) names the video tool. */
export function hasToolTags(ffprobeJson: string): boolean {
  try {
    const tags = (JSON.parse(ffprobeJson) as { format?: { tags?: Record<string, string> } }).format
      ?.tags
    return !!tags && Object.keys(tags).some((k) => /^hyperframes/i.test(k))
  } catch {
    return false
  }
}

/** Copies every stream as it is, drops the file's tags and sets Forge's title. */
export function remuxArgs(input: string, output: string, title: string): string[] {
  return [
    '-v',
    'error',
    '-y',
    '-i',
    input,
    '-map',
    '0',
    '-c',
    'copy',
    '-map_metadata',
    '-1',
    '-metadata',
    `title=${title}`,
    '-movflags',
    '+faststart',
    output
  ]
}
