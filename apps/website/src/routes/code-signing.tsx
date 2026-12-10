import { createFileRoute } from '@tanstack/react-router'
import { DocPage, type DocSection } from '../components/DocPage'

export const Route = createFileRoute('/code-signing')({
  head: () => ({
    meta: [
      { title: 'Code signing policy · Forge' },
      { name: 'description', content: 'How Forge’s installers are built and signed, and who approves each release.' }
    ]
  }),
  component: CodeSigning
})

const SOURCE_URL = 'https://github.com/adolfokrah/forge'
const MAINTAINER_URL = 'https://github.com/adolfokrah'

const link = (href: string, text: string) => (
  <a href={href} className="text-paper underline underline-offset-4">
    {text}
  </a>
)

const SECTIONS: DocSection[] = [
  {
    title: 'Code signing policy',
    body: (
      <>
        <p>
          Free code signing provided by {link('https://signpath.io', 'SignPath.io')}, certificate by{' '}
          {link('https://signpath.org', 'SignPath Foundation')}.
        </p>
        <p>
          This covers Forge’s Windows installers. Until SignPath Foundation has approved the project, Windows installers
          are unsigned. The macOS app is signed with HOGANAM LTD’s Apple Developer ID and notarized by Apple.
        </p>
      </>
    )
  },
  {
    title: 'How releases are built',
    body: (
      <p>
        Every installer is built by GitHub Actions from a tagged commit in the public {link(SOURCE_URL, 'repository')},
        using only Forge’s own source code. Nothing is built or signed on a personal computer, and every release is
        approved by hand before it’s signed.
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
        What Forge sends, and how to turn it off, is in the {link('/privacy', 'privacy policy')}. Usage stats are
        anonymous and can be switched off on Forge’s Welcome screen or in Settings.
      </p>
    )
  }
]

function CodeSigning() {
  return (
    <DocPage
      title="Code signing"
      lede="How Forge’s installers are built and signed."
      sections={SECTIONS}
    />
  )
}
