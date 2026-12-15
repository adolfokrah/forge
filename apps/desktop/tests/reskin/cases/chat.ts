import { expect, type ElectronApplication, type Page } from '@playwright/test'
import type { Case } from '../cases'
import { toHome } from '../../e2e/launch'
import {
  addMedia,
  ask,
  edit,
  openChat,
  play,
  push,
  reply,
  said,
  showcase,
  step,
  thumb
} from './chat-driver'
import { readFileSync } from 'fs'

// The chat column's frames. The AI is stood in for (chat-driver.ts): past messages are
// saved chats, a live reply is played in as events.

/** The first exchange of split-browser: edits, then the reply with its preview card. */
const HERO = [
  said('Make the hero calmer and put the app video under it'),
  reply([
    {
      kind: 'steps',
      steps: [
        edit('src/routes/index.tsx', 32, 14),
        edit('src/components/site/HeroVideo.tsx', 14, 0),
        edit('src/styles.css', 2, 7)
      ]
    },
    {
      kind: 'text',
      text: 'Done. The heading is lighter, the buttons sit closer, and the app video plays once under the hero.\n[preview:/]'
    }
  ])
]

/** split-browser's second message, still being answered. */
async function codexReply(win: Page, app: ElectronApplication, finish = false): Promise<void> {
  const ids = await openChat(win, app, HERO)
  await ask(win, 'Open the Codex site and show me how its app looks')
  await play(app, ids, [
    { type: 'step-start', step: step('Opened openai.com/codex in the browser') },
    {
      type: 'text',
      delta:
        'The app is quiet and dark: a slim rail of icons, recent chats grouped by project, and one big question in the middle with the prompt box pinned to the bottom.\n\nNext I’m checking `antigravity.google` so we can compare.'
    },
    ...(finish ? [{ type: 'done', ok: true, message: null }] : [])
  ])
}

export const CHAT: Case[] = [
  {
    name: 'chat-browser',
    frame: 'split-browser',
    reach: async (win, app) => {
      await codexReply(win, app)
      await win.getByTitle('Permissions').click()
      await expect(win.getByRole('menuitemradio', { name: /Auto/ })).toBeVisible()
    }
  },
  {
    name: 'chat-model',
    frame: 'split-model',
    reach: async (win) => {
      await toHome(win)
      const picker = win.getByRole('button', { name: 'Choose a model' })
      await expect(picker).toContainText('·', { timeout: 20_000 })
      await picker.click()
      await expect(win.getByText('Your AI plans')).toBeVisible()
    }
  },
  {
    name: 'chat-attach',
    frame: 'split-attach',
    reach: async (win, app) => {
      await codexReply(win, app, true)
      await win.getByTestId('attach-files').setInputFiles([
        {
          name: 'salon-moodboard.jpg',
          mimeType: 'image/jpeg',
          buffer: readFileSync(showcase('salon-1.jpg'))
        },
        { name: 'price-list.pdf', mimeType: 'application/pdf', buffer: Buffer.alloc(3 * 1024) }
      ])
      await win.getByTestId('chat-input').fill('Use these for the new pricing page')
      await win.getByTitle('Attach').click()
      await win.getByRole('menuitem', { name: /Website link/ }).click()
      await win.getByLabel('Website link').fill('stripe.com/payments')
    }
  },
  {
    name: 'chat-attach-drop',
    frame: 'split-attach-drop',
    reach: async (win, app) => {
      await codexReply(win, app)
      // Files dragged over the chat: only their types are known until they're dropped.
      await win.evaluate(() => {
        const dt = new DataTransfer()
        dt.items.add(new File(['x'], 'bakery-1.jpg', { type: 'image/jpeg' }))
        dt.items.add(new File(['x'], 'bakery-2.jpg', { type: 'image/jpeg' }))
        dt.items.add(new File(['x'], 'Salon redesign.fig'))
        document
          .querySelector('[data-testid="chat-input"]')
          ?.dispatchEvent(new DragEvent('dragenter', { bubbles: true, dataTransfer: dt }))
      })
      await expect(win.getByTestId('drop-overlay')).toBeVisible()
    }
  },
  {
    name: 'chat-attach-ready',
    frame: 'split-attach-ready',
    reach: async (win, app) => {
      await codexReply(win, app, true)
      await win.getByTestId('attach-files').setInputFiles([
        {
          name: 'moodboard.jpg',
          mimeType: 'image/jpeg',
          buffer: readFileSync(showcase('salon-1.jpg'))
        },
        { name: 'price-list.pdf', mimeType: 'application/pdf', buffer: Buffer.alloc(3 * 1024) }
      ])
      await win.getByTitle('Attach').click()
      await win.getByRole('menuitem', { name: /Website link/ }).click()
      await win.getByLabel('Website link').fill('glossier.com')
      await win.getByLabel('Website link').press('Enter')
      await win
        .getByTestId('chat-input')
        .fill('Build the Home and Install screens. Match the look of these two sites')
    }
  },
  {
    name: 'chat-queue',
    frame: 'split-queue',
    reach: async (win, app) => {
      await codexReply(win, app)
      await ask(win, 'Then open antigravity.google and compare the prompt boxes')
      await ask(win, 'Save a screenshot of each one to the board')
      await win.getByTestId('chat-input').fill('And make the Publish button say “Go live”')
    }
  },
  {
    name: 'chat-asks',
    frame: 'chat-asks',
    reach: async (win, app) => {
      const ids = await openChat(win, app, [])
      await ask(win, 'Add Stripe payments to the pricing page')
      await play(app, ids, [
        {
          type: 'prompt',
          prompt: {
            kind: 'permission',
            id: 'p1',
            title: 'Added a package',
            detail: 'npm install stripe @stripe/stripe-js'
          }
        },
        {
          type: 'prompt',
          prompt: {
            kind: 'question',
            id: 'q1',
            questions: [
              {
                id: 'plans',
                header: 'Plans',
                question: 'Which plans should people pay for?',
                multi: true,
                options: [
                  { label: 'Pro monthly', description: '' },
                  { label: 'Pro yearly', description: '' },
                  { label: 'Team', description: '' }
                ]
              },
              {
                id: 'after',
                header: 'After paying',
                question: 'Where should they go after paying?',
                multi: false,
                options: [
                  { label: 'Back to pricing', description: '' },
                  { label: 'A thank-you page', description: '' }
                ]
              }
            ]
          }
        },
        {
          type: 'prompt',
          prompt: {
            kind: 'plan',
            id: 'pl',
            plan: '1. Add a Stripe checkout button to each plan card\n2. Make a thank-you page at /thanks\n3. Keep the secret key on the server only'
          }
        }
      ])
      for (const chip of ['Pro monthly', 'Pro yearly', 'A thank-you page'])
        await win.getByRole('button', { name: chip }).click()
    }
  },
  {
    name: 'chat-notices',
    frame: 'chat-notices',
    reach: async (win, app) => {
      await openChat(win, app, [
        said('Save the contact form messages'),
        reply([
          {
            kind: 'text',
            text: 'To save messages I need a database. Neon gives this project one, with nothing to set up.\n[connect:neon]'
          }
        ])
      ])
      const at = new Date()
      at.setHours(16, 0, 0, 0)
      await push(app, 'usage:changed', {
        agent: 'claude',
        usage: {
          agent: 'claude',
          windows: [{ label: 'Weekly limit', usedPercent: 90, resetsAt: at.toISOString() }],
          blocked: false,
          blockedUntil: null,
          checkedAt: new Date().toISOString()
        }
      })
      await expect(win.getByRole('status').filter({ hasText: '90%' })).toBeVisible()
    }
  },
  {
    name: 'chat-notices-stop',
    frame: 'chat-notices',
    reach: async (win, app) => {
      await openChat(win, app, [said('Now make the footer links bigger')])
      const at = new Date()
      at.setHours(16, 0, 0, 0)
      await push(app, 'usage:changed', {
        agent: 'claude',
        usage: {
          agent: 'claude',
          windows: [{ label: '5-hour limit', usedPercent: 100, resetsAt: at.toISOString() }],
          blocked: true,
          blockedUntil: at.toISOString(),
          checkedAt: new Date().toISOString()
        }
      })
      await expect(win.getByRole('alert').filter({ hasText: 'used up' })).toBeVisible()
    }
  },
  {
    name: 'chat-attachments',
    frame: 'split-chat-attachments',
    reach: async (win, app) => {
      const pic = (n: string): Record<string, unknown> => ({
        kind: 'file',
        name: n,
        preview: thumb(n)
      })
      const ids = await openChat(win, app, [
        said(
          'Make the homepage feel like these photos: soft light, warm clay colours. Use the prices from the PDF.',
          [
            pic('salon-1.jpg'),
            pic('salon-2.jpg'),
            pic('clay-vases.jpg'),
            pic('ring-vase.jpg'),
            pic('arch-1.jpg'),
            { kind: 'file', name: 'price-list.pdf', preview: null },
            { kind: 'link', url: 'https://glossier.com/' }
          ]
        ),
        reply(
          [
            {
              kind: 'steps',
              steps: [
                step('Looked at 5 photos and price-list.pdf'),
                step('Took a screenshot of glossier.com')
              ]
            },
            {
              kind: 'text',
              text: 'I took the warm beige and terracotta from your photos and used the first one as the hero. The 6 services and prices from the PDF are now a list under it.\n\nThe salon chair photo is a bit dark, so I brightened it slightly.'
            }
          ],
          5_000
        )
      ])
      await win.getByTestId('attach-files').setInputFiles([
        {
          name: 'salon-2.jpg',
          mimeType: 'image/jpeg',
          buffer: readFileSync(showcase('salon-2.jpg'))
        }
      ])
      await expect(win.getByTestId('attachment-chip')).toBeVisible()
      await ask(win, 'Use this one for the team section instead')
      await play(app, ids, [
        { type: 'step-start', step: step('Looked at your attachment', 'running') }
      ])
    }
  },
  {
    name: 'chat-media',
    frame: 'split-chat-media',
    reach: async (win, app) => {
      const ids = await openChat(win, app, [])
      const media = addMedia(ids.dir, [
        'bakery-1.jpg',
        'bakery-2.jpg',
        'food-1.jpg',
        'coffee-1.jpg'
      ])
      await win.waitForTimeout(1000)
      await ask(
        win,
        'Make a hero photo of fresh bread on a wooden counter, a short video of the oven, and calm music for the menu page'
      )
      await play(app, ids, [
        { type: 'step-start', step: step('Made 4 images with Higgsfield · 18s') },
        {
          type: 'text',
          delta:
            'Here are four takes on the hero. I used the second one: warm morning light and room on the left for the heading.'
        },
        ...media.map((path) => ({ type: 'media', media: { path, kind: 'image' } })),
        { type: 'step-start', step: step('Downloaded a photo from Unsplash') },
        ...addMedia(ids.dir, ['arch-1.jpg']).map((path) => ({
          type: 'media',
          media: { path, kind: 'image' }
        })),
        { type: 'done', ok: true, message: null }
      ])
    }
  },
  {
    name: 'chat-previews',
    frame: 'split-chat-previews',
    reach: async (win, app) => {
      const done = (text: string): Record<string, unknown> => ({ text, status: 'completed' })
      await openChat(win, app, [
        said('Build the About page and the install steps from the board'),
        reply(
          [
            {
              kind: 'todos',
              items: [
                done('About: opening, photo and story'),
                done('Three big facts'),
                done('Install: three step cards'),
                done('Check both on a phone')
              ]
            },
            {
              kind: 'text',
              text: 'Both pages are built. The About page opens with the story, then the photo and the three facts. The install page shows the three steps for Mac, Windows and Linux.\n[preview:/about]\n[preview:/install]\n[preview:/#download]'
            }
          ],
          5_000
        )
      ])
    }
  },
  {
    name: 'chat-preview-stopped',
    frame: 'preview-problems',
    reach: async (win, app) => {
      const ids = await openChat(win, app, [
        said('Split the pricing cards into their own file'),
        reply([{ kind: 'text', text: 'Done: the cards now live in `PricingCard.tsx`.' }], 5_000)
      ])
      await push(app, 'preview:status', {
        projectId: ids.projectId,
        status: { state: 'failed', message: 'The site couldn’t start.' }
      })
      // The pane says so too; the chat's card is the one compared here.
      await expect(win.getByTestId('chat-log').getByText('Preview stopped')).toBeVisible()
    }
  }
]
