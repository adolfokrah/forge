import { splitPhoneLogs } from '@shared/phone-logs'

// What the AI is told with each message in a mobile app project.

/** How much of the phone's log goes with a message. */
const PHONE_LINES = 40
const PHONE_CHARS = 4000

/** With every message in a mobile app project (Home's "Mobile app"). */
export const MOBILE_NOTE =
  'This project is a mobile app made with Expo (React Native): follow the forge-mobile skill and Expo’s skills. Start it with run_server, named "Mobile app" (`npx expo start --port $PORT --host lan`), never in your own terminal. The person tries it on their own phone through Expo Go, from the QR code Forge shows, so a change to the app gets an [app] line, never [preview:] lines. Forge’s browser tools don’t show a mobile app; what the app on the phone logs comes with each message. Its web build is not a website: never run, open or offer it as the web version. A website or web app is built with web tools, in its own folder next to the mobile app (started with run_server as "Website"), or as its own Forge project.'

/** MOBILE_NOTE, then the newest lines the app on the phone logged (console logs, errors). */
export function mobileTurnNote(previewLog: readonly string[]): string {
  const phone = splitPhoneLogs(previewLog).phone.slice(-PHONE_LINES).join('\n').slice(-PHONE_CHARS)
  return phone.trim()
    ? `${MOBILE_NOTE} The phone’s newest log lines:\n${phone}\n`
    : `${MOBILE_NOTE} The phone hasn’t logged anything since the preview started.`
}
