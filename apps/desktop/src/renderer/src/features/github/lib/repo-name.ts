/** A name GitHub accepts for a new repository, made from a project's name or what was typed. */
export const repoName = (name: string): string =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 100) || 'my-site'
