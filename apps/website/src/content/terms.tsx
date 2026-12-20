import { type DocSection } from '../components/DocPage'
import { SOURCE_URL } from './site'

// The terms of service page's text.

const LICENSE_URL = `${SOURCE_URL}/blob/main/LICENSE.md`

const link = (href: string, text: string) => (
  <a href={href} className="text-paper underline underline-offset-4">
    {text}
  </a>
)

export const SECTIONS: DocSection[] = [
  {
    title: 'Who provides Forgeai',
    body: (
      <p>
        Forgeai is made and run by Adolphus Okrah. These terms cover the Forgeai app, the forgeai.run
        website and Forgeai hosting. By using any of them you agree to these terms.
      </p>
    )
  },
  {
    title: 'The Forgeai app',
    body: (
      <>
        <p>
          The app is free. Its source is published under the{' '}
          {link(LICENSE_URL, 'Functional Source License, Version 1.1, MIT Future License')}, which
          lets you use it, change it and share it, with the limits that license sets out.
        </p>
        <p>
          Forgeai works with Claude, ChatGPT (Codex), DeepSeek and Gemini accounts or API keys, and
          also connects to models through OpenCode, including free options. Provider limits or
          charges may apply to some models. Forgeai adds no AI fee and is not responsible for what
          those services answer.
        </p>
        <p>
          What the AI builds is yours. Check it before you rely on it: generated code can be wrong,
          insecure or unsuitable for your purpose.
        </p>
      </>
    )
  },
  {
    title: 'Forgeai hosting',
    body: (
      <>
        <p>
          Hosting is optional. You sign in with GitHub, and the plan you are on sets how many sites
          and custom domains you can have and how much server usage is included. Free hosts one
          site. Pro is billed monthly in advance through Stripe at the price shown in Forgeai,
          includes several sites, and charges $3.00 a month for each site beyond those, plus the
          server usage beyond the included amount at the rates shown in Forgeai, on your next invoice.
          You can cancel Pro at any time in Forgeai; it ends at the close of the paid month.
        </p>
        <p>
          A site that goes over its plan’s allowance, or over a spending limit you set, pauses until
          the next month or until you upgrade. Moving from Pro to Free keeps your sites and domains
          running, but you cannot add more until you are within Free’s limits.
        </p>
        <p>
          You own your sites and are responsible for what they publish. Do not use Forgeai hosting for
          anything illegal, for malware, phishing, spam, harassment, or content you have no right to
          publish. We may pause or remove a site that breaks these rules or the law, and close an
          account that keeps doing so.
        </p>
      </>
    )
  },
  {
    title: 'Domains',
    body: (
      <p>
        A domain bought in Forgeai is registered through a registrar in your name, and the registry’s
        own rules apply to it. The price, renewal and refund terms are shown before you buy.
      </p>
    )
  },
  {
    title: 'Availability and liability',
    body: (
      <>
        <p>
          Forgeai and Forgeai hosting are provided as they are, without a promise that they will always
          be available or free of faults. Keep your own copy of your project: Forgeai can push it to
          GitHub for you.
        </p>
        <p>
          To the extent the law allows, our liability for any claim arising from Forgeai or Forgeai
          hosting is limited to the amount you paid us in the three months before the claim.
        </p>
      </>
    )
  },
  {
    title: 'Privacy',
    body: (
      <p>
        What Forgeai sends and keeps, and how to turn it off, is in the{' '}
        {link('/privacy', 'privacy policy')}.
      </p>
    )
  },
  {
    title: 'Changes and contact',
    body: (
      <>
        <p>
          These terms may change as Forgeai changes. The date at the top of this page is the date of
          the current version, and a change that affects paid hosting is announced in Forgeai before
          it applies.
        </p>
        <p>Questions about these terms go through the {link('/support', 'support page')}.</p>
      </>
    )
  }
]
