// Mobile app clip: ask for a mobile app in the bakery's project, open it from its card (the
// page with its QR code, in a tab beside the site), try it on a phone, send it to the stores.
import type { SceneScript } from './timeline'

/** When things happen in the mobile app clip (script seconds; it plays slower, see PACE). */
export const PHONE = {
  prompt: 'Now make a mobile app so customers can order ahead',
  typing: [1.8, 5.2],
  sent: 5.8,
  todos: [
    { at: 6.1, text: 'Set up the app' },
    { at: 7.2, text: 'Menu screen' },
    { at: 8.3, text: 'Order screen' },
    { at: 9.4, text: 'Check that it runs' }
  ],
  todosDone: 10.7,
  reply: 10.9,
  /** The app card under the reply, and the click that opens the phone page's tab. */
  card: 11.6,
  opened: 13,
  /** The phone scans the code: the app opens on it, then is tapped through. */
  scanned: 15.9,
  menu: 16.9,
  orderTap: 20.4,
  placeTap: 22.8,
  /** "Publish to stores" is opened. */
  stores: 26.2,
  replies: {
    made: 'Your app is ready. Scan the code to open it on your phone.'
  },
  /** The phone page's address (the tab's address bar), and the Expo Go address in its code. */
  pageUrl: 'http://127.0.0.1:52841/5b6c0e9e-6d2a-4c1e-9f0a-3e1d2c4b5a69',
  expoUrl: 'exp://192.168.1.24:8081'
} as const

/** The mobile app’s screen at `t`: off, opening, the menu, an order, or the order placed. */
export function phoneScreenAt(t: number): 'off' | 'splash' | 'menu' | 'order' | 'placed' {
  if (t < PHONE.scanned) return 'off'
  if (t < PHONE.menu) return 'splash'
  if (t < PHONE.orderTap + 0.3) return 'menu'
  if (t < PHONE.placeTap + 0.3) return 'order'
  return 'placed'
}

export const PHONE_SCRIPT: SceneScript = {
  camera: [
    { at: 0, to: null, zoom: 1 },
    { at: 0.8, to: null, zoom: 1 },
    { at: 1.6, to: 'composer', zoom: 1.5 },
    { at: 5.8, to: 'composer', zoom: 1.5 },
    { at: 6.3, to: null, zoom: 1 },
    { at: 11.8, to: null, zoom: 1 },
    { at: 12.3, to: 'app-card', zoom: 1.5 },
    { at: 13, to: 'app-card', zoom: 1.5 },
    { at: 13.4, to: null, zoom: 1 },
    { at: 14, to: 'phone-page', zoom: 1.3 },
    { at: 15.6, to: 'phone-page', zoom: 1.3 },
    { at: 16.4, to: 'phone-mock', zoom: 1.5 },
    { at: 24, to: 'phone-mock', zoom: 1.5 },
    { at: 24.6, to: null, zoom: 1 },
    { at: 25.4, to: 'stores', zoom: 2 },
    { at: 28.4, to: 'stores', zoom: 2 },
    { at: 29.2, to: null, zoom: 1 }
  ],
  cursor: [
    { at: 0, to: { x: 900, y: 560 } },
    { at: 0.8, to: { x: 900, y: 560 } },
    { at: 1.6, to: 'composer' },
    { at: 5.2, to: 'composer' },
    { at: 5.6, to: 'send' },
    { at: 6.3, to: { x: 900, y: 420 } },
    { at: 11.8, to: { x: 900, y: 420 } },
    { at: 12.5, to: 'app-card' },
    { at: 13.1, to: 'app-card' },
    { at: 14, to: { x: 700, y: 420 } },
    { at: 19.8, to: 'phone-order' },
    { at: 20.6, to: 'phone-order' },
    { at: 22.4, to: 'phone-place' },
    { at: 23, to: 'phone-place' },
    { at: 25, to: 'stores' },
    { at: 26.6, to: 'stores' },
    { at: 29.6, to: { x: 900, y: 560 } }
  ],
  clicks: [1.6, 5.8, 13, 20.4, 22.8, 26.2],
  chapters: [
    { at: 0, label: 'Ask for an app' },
    { at: 5.8, label: 'Watch it work' },
    { at: 11.6, label: 'Open it' },
    { at: 15.9, label: 'Try it on your phone' },
    { at: 25.2, label: 'Send it to the stores' }
  ],
  // From when the camera has eased out after the request until its reply is done.
  streaming: [[6.3, 11.6]]
}
