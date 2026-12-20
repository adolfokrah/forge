import { type DocSection } from '../components/DocPage'

// The privacy page's text.

const ISSUES_URL = 'https://github.com/adolfokrah/forge/issues'

export const SECTIONS: DocSection[] = [
  {
    title: 'The Forgeai app',
    body: (
      <>
        <p>
          Your projects, code and chats stay on your computer. Forgeai doesn’t send them anywhere
          unless you publish a site, push to GitHub, or use a connector you added.
        </p>
        <p>
          Once a day, Forgeai sends one anonymous usage heartbeat: a random install ID made on your
          computer, the Forgeai version, your operating system and processor type, whether an AI is
          set up (and which one), and whether you’ve published a site. It holds no name, email,
          project or code, and no IP address is stored. The same install ID goes with update
          downloads, so each update counts once per computer. Turn both off in Settings › Forge ›
          Privacy.
        </p>
      </>
    )
  },
  {
    title: 'The AI',
    body: (
      <p>
        Forgeai runs Claude, ChatGPT (Codex), DeepSeek or Gemini using your own account or API key,
        and also connects to models through OpenCode. Prompts and project context go to the service
        or model provider you choose, under its terms. Forgeai never sees your sign-in credentials.
      </p>
    )
  },
  {
    title: 'Forgeai hosting',
    body: (
      <p>
        When you publish, Forgeai hosting keeps your site’s files, the site name and owner, any custom
        domains, and your GitHub account ID and username, which is how you sign in. If your GitHub
        profile shows an email address, it’s kept to send you usage and billing alerts. Visitor
        counts for your sites hold no cookies or personal data.
      </p>
    )
  },
  {
    title: 'Payments',
    body: (
      <p>
        Forgeai Pro is paid through Stripe. Your card and payment details go to Stripe; Forgeai never
        sees them.
      </p>
    )
  },
  {
    title: 'Downloads',
    body: (
      <p>
        Downloads of Forgeai are counted by version, system and country, without IP addresses or
        browser details. When an installed Forgeai checks for updates, the check is counted by system
        and country too: only a one-way code made from the network address and the day is kept, it
        changes every day, and the address itself is never stored.
      </p>
    )
  },
  {
    title: 'Questions',
    body: (
      <p>
        Ask on{' '}
        <a href={ISSUES_URL} className="text-paper underline underline-offset-4">
          GitHub
        </a>
        .
      </p>
    )
  }
]
