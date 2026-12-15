import { splitPhoneLogs } from '@shared/phone-logs'

// What the AI is told with each message in a phone app project.

/** How much of the phone's log goes with a message. */
const PHONE_LINES = 40
const PHONE_CHARS = 4000

/** With every message in a mobile app project (Home's "Mobile app"). */
export const MOBILE_NOTE =
  'This project is a phone app made with Expo (React Native): follow the forge-mobile skill and Expo’s skills. The person tries it on their own phone through Expo Go, from the code in Forge’s Preview tab, so there are no [preview:] lines in your replies. Forge’s browser tools don’t show a phone app; what the app on the phone logs comes with each message.'

/** MOBILE_NOTE, then the newest lines the app on the phone logged (console logs, errors). */
export function mobileTurnNote(previewLog: readonly string[]): string {
  const phone = splitPhoneLogs(previewLog).phone.slice(-PHONE_LINES).join('\n').slice(-PHONE_CHARS)
  return phone.trim()
    ? `${MOBILE_NOTE} The phone’s newest log lines:\n${phone}\n`
    : `${MOBILE_NOTE} The phone hasn’t logged anything since the preview started.`
}
