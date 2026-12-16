// A mobile app's preview log holds two things: the Expo server's own output, and what the
// app on the phone logs (console.log and friends), which Expo prints as " LOG  …",
// " WARN  …" or " ERROR  …", sometimes after an "iOS " or "Android " tag.

// eslint-disable-next-line no-control-regex
const ANSI = /\u001b\[[0-9;]*m/g
const PHONE_LINE = /^(?:(?:iOS|Android|Web|DOM) )?\s*(LOG|INFO|WARN|ERROR|DEBUG|TRACE|TABLE|DIR)\s/

/** A preview log split into the server's lines and the phone's. */
export function splitPhoneLogs(lines: readonly string[]): { server: string[]; phone: string[] } {
  const server: string[] = []
  const phone: string[] = []
  let inPhone = false
  for (const raw of lines) {
    const line = raw.replace(ANSI, '')
    // A message over several lines (a stack, an object) goes on indented or blank lines.
    inPhone = PHONE_LINE.test(line) || (inPhone && (line === '' || /^\s/.test(line)))
    ;(inPhone ? phone : server).push(line)
  }
  return { server, phone }
}
