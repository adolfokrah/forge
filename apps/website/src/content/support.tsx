import { type DocSection } from '../components/DocPage'
import { SOURCE_URL } from './site'

// The support page's text.

const ISSUES_URL = `${SOURCE_URL}/issues`
const DISCUSSIONS_URL = `${SOURCE_URL}/discussions`

const link = (href: string, text: string) => (
  <a href={href} className="text-paper underline underline-offset-4">
    {text}
  </a>
)

export const SECTIONS: DocSection[] = [
  {
    title: 'Something isn’t working',
    body: (
      <>
        <p>
          Open an issue on {link(ISSUES_URL, 'GitHub')}. Say what you were doing, what you expected
          and what happened instead; a screenshot helps. Issues are read every week and fixes ship
          in the next release.
        </p>
      </>
    )
  },
  {
    title: 'Questions and ideas',
    body: (
      <p>
        Ask in {link(DISCUSSIONS_URL, 'GitHub Discussions')}: how to do something, what forgeAi can
        do, or what it should do next.
      </p>
    )
  },
  {
    title: 'Installing and updating',
    body: (
      <p>
        The {link('/install', 'install steps')} cover Mac, Windows and Linux. forgeAi updates itself;
        a copy from the Microsoft Store is updated by the Store. The{' '}
        {link('/changelog', 'changelog')} lists what changed in each version.
      </p>
    )
  },
  {
    title: 'Your data',
    body: (
      <p>
        Your projects, code and chats stay on your computer. What forgeAi sends, and how to turn it
        off, is in the {link('/privacy', 'privacy policy')}.
      </p>
    )
  }
]
