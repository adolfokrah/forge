// Forge Motion's words and starting ideas.

/** Requests to start from, put in the chat box with one click. */
export const IDEAS = [
  'Make a 30-second launch video for this project',
  'Make a vertical 15-second clip for social media',
  'Make a short explainer that walks through how it works',
  'Make an animated logo reveal'
]

/** The name a video started from "New video" gets until it's renamed. */
export const NEW_VIDEO_NAME = 'Untitled video'

/** What setting up Motion downloads, said plainly. */
export const SETUP_SIZE = 'about 250 MB, downloaded once'

/** How long a selected layer's chip waits for its picture before going in without one. */
export const PICTURE_WAIT_MS = 2500

/** Export's two qualities, in the popover's order (the first is the default). */
export const EXPORT_QUALITIES: { id: 'delivery' | 'draft'; title: string; detail: string }[] = [
  { id: 'delivery', title: 'Final', detail: 'Best quality, for sharing' },
  { id: 'draft', title: 'Quick preview', detail: 'Renders faster, to check it' }
]
