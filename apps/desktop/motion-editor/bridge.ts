// The editor's line to Forge (it runs in a frame inside Forge's Motion tab). When the
// selection changes (one layer, or several with Shift-click or a drag box), Forge hears
// what's selected right away, then a picture of each, so the person can ask the AI to
// change them.

interface Snapshot {
  thumbnailUrl?: string
}

/** At most this many pictures per selection (the chat takes a few chips at a time). */
const MAX_PICTURES = 6

let single: Snapshot | null = null
let group: Snapshot[] = []
let latest = 0
let timer: number | undefined

function post(message: Record<string, unknown>, transfer: Transferable[] = []): void {
  if (window.parent === window) return
  window.parent.postMessage({ forge: 'motion', ...message }, '*', transfer)
}

/** What's selected now: the group when there are several, else the one layer. */
function current(): Snapshot[] {
  if (group.length > 1) return group
  return single ? [single] : []
}

async function picture(s: Snapshot): Promise<ArrayBuffer | null> {
  if (!s.thumbnailUrl) return null
  return fetch(s.thumbnailUrl)
    .then((r) => (r.ok ? r.arrayBuffer() : null))
    .catch(() => null)
}

// Single and group selections change together; wait a moment and send what settled.
function publish(): void {
  window.clearTimeout(timer)
  timer = window.setTimeout(() => {
    const key = ++latest
    const selections = current()
    post({ type: 'selection', key, selections })
    void Promise.all(selections.slice(0, MAX_PICTURES).map(picture)).then((images) => {
      if (key !== latest) return
      const buffers = images.filter((i): i is ArrayBuffer => !!i)
      post({ type: 'selection-images', key, images }, buffers)
    })
  }, 120)
}

window.addEventListener('forge:selection', (e) => {
  single = (e as CustomEvent<Snapshot | null>).detail
  publish()
})
window.addEventListener('forge:group-selection', (e) => {
  group = (e as CustomEvent<Snapshot[]>).detail ?? []
  publish()
})
