// Which saved changes reach the published site. Forge also saves its own things in the
// project (the Artifacts board, chats, notes for the AI); those never go live, so they
// don't make the site out of date.

/** Files that are Forge's or the AI's, not the site's. */
const NOT_SITE = [/^\.forge\//, /^(AGENTS|CLAUDE|GEMINI)\.md$/i]

/** True when any of these changed files (project-relative) is part of the site. */
export function touchesSite(paths: string[]): boolean {
  return paths.some((p) => p.trim() && !NOT_SITE.some((re) => re.test(p.trim())))
}
