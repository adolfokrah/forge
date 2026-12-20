// What's new, release by release: the slides the "What's new" dialog shows once after an update.
//
// Releasing: add the new version at the TOP of RELEASES (same number as package.json) with up to
// four slides, and give each slide its picture in components/art/. The first time someone
// launches that version after updating, the sidebar shows a "What's new" card (its picture is
// the first slide's); clicking it opens the dialog. Versions with no entry here show nothing.

export type SlideId = 'themes' | 'panels' | 'projects' | 'browser'

/** One slide: its name in the step row, a headline, and the line under the title. */
export interface Slide {
  id: SlideId
  label: string
  title: string
  summary: string
}

export interface Release {
  version: string
  slides: Slide[]
}

/** Newest first. */
export const RELEASES: Release[] = [
  {
    version: '0.4.8',
    slides: [
      {
        id: 'themes',
        label: 'New looks',
        title: 'Four new themes',
        summary: 'Graphite Dark, Graphite Light, Ember and Moss. Pick one in Settings › Appearance.'
      },
      {
        id: 'panels',
        label: 'Panel style',
        title: 'Rounded or flat panels',
        summary:
          'New flat panels sit edge to edge, split by a line. Rounded cards are still the default.'
      },
      {
        id: 'projects',
        label: 'Projects',
        title: 'Your projects, your way',
        summary: 'Home and Projects have a new look. See your projects as a grid or a list.'
      },
      {
        id: 'browser',
        label: 'Back and forward',
        title: 'Back and forward everywhere',
        summary:
          'Sidebar arrows take you back to the last screen, and the address bar remembers where you’ve been.'
      }
    ]
  }
]

/** The release notes for this version of the app, or undefined when there are none. */
export function releaseFor(version: string, releases: Release[] = RELEASES): Release | undefined {
  return releases.find((r) => r.version === version)
}

/** The newest release notes (what the palette's "What's new" opens). */
export function latestRelease(releases: Release[] = RELEASES): Release | undefined {
  return releases[0]
}
