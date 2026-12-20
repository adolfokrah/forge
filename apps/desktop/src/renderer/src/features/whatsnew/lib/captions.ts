import type { SlideId } from './releases'

/** One caption: from `at` seconds into the clip until the next one starts. */
export interface Caption {
  at: number
  text: string
}

/** What each slide's clip is doing, step by step, timed to the recording. */
export const CAPTIONS: Record<SlideId, Caption[]> = {
  themes: [
    { at: 0, text: 'Four new themes. Open AI accounts at the bottom of the sidebar…' },
    { at: 3.4, text: '…and choose Settings.' },
    { at: 6.2, text: 'Open Appearance to see every theme.' },
    { at: 8.6, text: 'Click one to try it: Graphite Light…' },
    { at: 9.8, text: '…Ember…' },
    { at: 10.7, text: '…and Moss.' },
    { at: 12, text: 'Switch back any time.' }
  ],
  panels: [
    { at: 0, text: 'Panels can be rounded cards or flat columns. Open Settings…' },
    { at: 2.6, text: '…then Appearance.' },
    { at: 4, text: 'Choose Rounded.' },
    { at: 6, text: 'Back in your project, the chat and panel are rounded cards with a gap.' },
    { at: 8.6, text: 'Want them flat? Open Settings again…' },
    { at: 10.1, text: '…and choose Flat.' },
    { at: 12.3, text: 'Flat panels sit edge to edge, split by a thin line.' }
  ],
  projects: [
    { at: 0, text: 'Projects has a new look.' },
    { at: 1.1, text: 'Open Projects from the sidebar.' },
    { at: 3.3, text: 'Your projects show as a grid.' },
    { at: 5.7, text: 'Use the layout switch to see them as a list.' }
  ],
  browser: [
    { at: 0, text: 'Back and forward arrows now work across screens.' },
    { at: 1.5, text: 'Open a project…' },
    { at: 3.1, text: '…and show its panel.' },
    { at: 4.5, text: 'Press Back to return to the last screen you were on.' },
    { at: 6.5, text: 'Press Forward to go on again.' }
  ]
}

/** The caption showing `time` seconds into a clip. */
export function captionAt(captions: Caption[], time: number): string {
  let text = captions[0]?.text ?? ''
  for (const c of captions) if (time >= c.at) text = c.text
  return text
}
