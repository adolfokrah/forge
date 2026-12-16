// Releasing a mobile app: the store accounts it needs and what to ask the AI.

/** The store accounts, with where to sign up and what they cost. */
export const STORE_ACCOUNTS: {
  icon: 'apple' | 'google-play'
  name: string
  note: string
  url: string
}[] = [
  {
    icon: 'apple',
    name: 'Apple Developer',
    note: '$99 a year, for the App Store and TestFlight',
    url: 'https://developer.apple.com/programs/enroll/'
  },
  {
    icon: 'google-play',
    name: 'Google Play Console',
    note: '$25 once, for Google Play',
    url: 'https://play.google.com/console/signup'
  }
]

/** What the release buttons ask the AI. */
export const RELEASE_ASKS = [
  {
    label: 'Build a test version',
    detail: 'To install on your own phone',
    prompt:
      'Build a test version of my app that I can install on my phone, and tell me how to install it.'
  },
  {
    label: 'Release to the App Store',
    detail: 'Through TestFlight first',
    prompt:
      'Release my app to the App Store: walk me through what I need, build it, and submit it to TestFlight and App Store review.'
  },
  {
    label: 'Release to Google Play',
    detail: 'Starting with internal testing',
    prompt:
      'Release my app to Google Play: walk me through what I need, build it, and submit it, starting with internal testing.'
  }
]
