// The attachments the clips put in the chat box, shaped like the app's own drafts so the
// app's attachment chip draws them.
import type { Draft } from '@renderer/features/attachments/types'
import { HERO_THUMB } from './hero-thumb'

const NO_IMAGE = new Uint8Array()

/** The bakery's hero, picked with Annotate in the preview. */
export const HERO_DRAFT: Draft = {
  id: 'hero',
  kind: 'element',
  preview: HERO_THUMB,
  selector: 'section.hero',
  tag: 'section',
  text: 'Bread worth waking up for.',
  html: '<section class="hero">',
  image: NO_IMAGE
}

/** The launch video's title, picked in Motion's player. */
export const TITLE_DRAFT: Draft = {
  id: 'title',
  kind: 'element',
  preview: null,
  selector: 'h1',
  tag: 'h1',
  text: 'Our new sourdough',
  html: 'Title at 0:07',
  image: NO_IMAGE,
  motion: { video: 'sourdough-launch', file: 'index.html', time: 7 }
}
