import { type DocSection } from '../components/DocPage'
import { STORE_WINDOWS } from '../lib/os'

// The code signing policy page's text.

const SOURCE_URL = 'https://github.com/adolfokrah/forge'
const MAINTAINER_URL = 'https://github.com/adolfokrah'

const link = (href: string, text: string) => (
  <a href={href} className="text-paper underline underline-offset-4">
    {text}
  </a>
)

export const SECTIONS: DocSection[] = [
  {
    title: 'Code signing policy',
    body: (
      <>
        <p>The macOS app is signed with HOGANAM LTD’s Apple Developer ID and notarized by Apple.</p>
        {STORE_WINDOWS ? (
          <p>
            On Windows, Forgeai from the {link(STORE_WINDOWS, 'Microsoft Store')} is signed by
            Microsoft and opens without warnings. The installer from this site isn’t signed yet, so
            Windows may say “Windows protected your PC” the first time you open it. Choose More
            info, then Run anyway. Linux packages aren’t signed either.
          </p>
        ) : (
          <p>
            Windows installers aren’t signed yet, so Windows may say “Windows protected your PC” the
            first time you open one. Choose More info, then Run anyway. Linux packages aren’t signed
            either.
          </p>
        )}
      </>
    )
  },
  {
    title: 'How releases are built',
    body: (
      <p>
        Every installer is built by GitHub Actions from a tagged commit in the public{' '}
        {link(SOURCE_URL, 'repository')}, using only Forgeai’s own source code. Nothing is built or
        signed on a personal computer, and every release is approved by hand before it’s published.
      </p>
    )
  },
  {
    title: 'Team roles',
    body: (
      <ul className="list-disc space-y-2 pl-5">
        <li>Committers and reviewers: {link(MAINTAINER_URL, '@adolfokrah')}</li>
        <li>Approvers: {link(MAINTAINER_URL, '@adolfokrah')}</li>
      </ul>
    )
  },
  {
    title: 'Privacy',
    body: (
      <p>
        What Forgeai sends, and how to turn it off, is in the {link('/privacy', 'privacy policy')}.
        Usage stats are anonymous and can be switched off on Forgeai’s Welcome screen or in Settings.
      </p>
    )
  }
]
