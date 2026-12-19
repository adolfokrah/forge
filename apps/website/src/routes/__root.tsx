import { HeadContent, Scripts, createRootRoute } from '@tanstack/react-router'
import appCss from '../styles.css?url'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'Forge: vibe code apps the right way' },
      {
        name: 'description',
        content:
          'Forge is a free app for Mac, Windows and Linux that turns your ideas into real websites, mobile apps, desktop apps, designs and videos, using Claude, ChatGPT, DeepSeek, Gemini, Grok, Muse or OpenCode models, including free options.'
      }
    ],
    links: [
      { rel: 'stylesheet', href: appCss },
      { rel: 'icon', type: 'image/png', href: '/favicon.png?v=2' },
      { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
      { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
      { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' },
      {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=Geist:wght@300;400;500;600&family=Instrument+Serif&family=Archivo+Black&display=swap'
      },
      // The Forge window in the hero uses the app's own font (its own link: a missing
      // family would fail the whole request above).
      {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=Google+Sans+Flex:wght@400;500;600&display=swap'
      }
    ]
  }),
  shellComponent: RootDocument
})

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body className="bg-ink font-sans text-paper antialiased">
        {children}
        <Scripts />
      </body>
    </html>
  )
}
