// What the tour's Home shows under the prompt box: a couple of recent projects.

/** A recent project, as Home's list shows it. */
export interface DemoProject {
  name: string
  when: string
  path: string
}

export const RECENT: DemoProject[] = [
  { name: 'Portfolio', when: 'Dec 14', path: '~/Forge/projects/portfolio' },
  { name: 'Running club', when: 'Dec 11', path: '~/Forge/projects/running-club' }
]
