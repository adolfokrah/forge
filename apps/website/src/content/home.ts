// The homepage's words and lists: showcase, features, pricing and questions.

// Small line icons for the showcase lists, picked by what each point is about.
export const POINT_ICONS: [RegExp, string][] = [
  [/photo|screenshot|pdf/i, 'M3.5 4.5h13v11h-13z M3.5 12.5l3.5-3.5 3 3 2-2 4.5 4.5 M12.5 7.5h.01'],
  [
    /link/i,
    'M8.5 11.5l3-3 M7 9.5l-1.5 1.5a2.5 2.5 0 003.5 3.5l1.5-1.5 M13 10.5l1.5-1.5a2.5 2.5 0 00-3.5-3.5L9.5 7'
  ],
  [/model|claude|chatgpt|deepseek|gemini/i, 'M4 7h10l-2.5-2.5 M16 13H6l2.5 2.5'],
  [
    /address|domain/i,
    'M10 3.5a6.5 6.5 0 100 13 6.5 6.5 0 000-13z M3.5 10h13 M10 3.5c1.8 1.8 2.6 4 2.6 6.5s-.8 4.7-2.6 6.5c-1.8-1.8-2.6-4-2.6-6.5s.8-4.7 2.6-6.5z'
  ],
  [
    /again|change/i,
    'M15.5 8.5A5.5 5.5 0 005 7 M4.5 11.5A5.5 5.5 0 0015 13 M5 3.5V7h3.5 M15 16.5V13h-3.5'
  ],
  [/right now|live visitors/i, 'M3 10h3l2-4.5 4 9 2-4.5h3'],
  [
    /map|countries/i,
    'M10 16.5s5-4.3 5-8.5a5 5 0 00-10 0c0 4.2 5 8.5 5 8.5z M10 9.5a1.5 1.5 0 100-3 1.5 1.5 0 000 3z'
  ],
  [/pages|came from/i, 'M4 15.5V11 M8.7 15.5V7 M13.3 15.5V9 M18 15.5V4.5'],
  [
    /visiting/i,
    'M2.5 10s2.7-5 7.5-5 7.5 5 7.5 5-2.7 5-7.5 5-7.5-5-7.5-5z M10 12a2 2 0 100-4 2 2 0 000 4z'
  ]
]

export const showcase: {
  id: string
  title: string
  body: string
  image: string
  points?: string[]
}[] = [
  {
    id: 'describe',
    title: 'Describe it, and watch it get built',
    body: 'Type what you want in the chat box, the way you’d explain it to a friend. Add a photo, a screenshot or a link to a site you like. Forge writes the code and the preview fills in as each part lands.',
    image:
      'Chat box with a typed request and an attached screenshot, the preview updating beside it',
    points: [
      'Attach photos, screenshots and PDFs',
      'Paste a link to a site you like as a starting point',
      'Switch between Claude, ChatGPT, DeepSeek and Gemini models whenever you like'
    ]
  },
  {
    id: 'figma',
    title: 'Bring your own Figma design',
    body: 'Already designed it? Export your Figma file and drop it into the chat. Forge shows the pages it found, you pick the ones you want, and it builds them as real, working pages.',
    image: 'Figma picker listing website pages, phone screens and components to choose from'
  },
  {
    id: 'publish',
    title: 'Publish with one click',
    body: 'Press Publish and your site is online at a free Forge address. Change something later, publish again, and visitors see the new version. No servers or hosting dashboards to learn.',
    image: 'Publish button open, showing the live address of the site',
    points: [
      'A free Forge address to start with',
      'Your own domain with Hosting Pro',
      'Publish again whenever you change something',
      'See who’s visiting once the site is live'
    ]
  },
  {
    id: 'visitors',
    title: 'See who’s visiting',
    body: 'Once your site is live, Forge shows how many people are on it right now, where they come from on a world map, and which pages they read. No cookies, no tracking code to add.',
    image: 'Analytics with a world map of visitors',
    points: [
      'Live visitors, right now',
      'Countries and cities on a map',
      'Top pages and where visitors came from'
    ]
  }
]

export const features = [
  [
    'Free, with its source on GitHub',
    'The whole app is free, and its code is public on GitHub. Read it, change it, or help build it.'
  ],
  [
    'Your own AI plan',
    'Forge works with Claude, ChatGPT (Codex), DeepSeek and Gemini through your own setup or API key. No second AI subscription.'
  ],
  [
    'Real code you own',
    'Each site is an ordinary project folder on your computer. Move it, copy it, host it anywhere.'
  ],
  [
    'Point at it',
    'Click any part of the preview, or draw on it, and say what to change. “Make this bigger” is enough.'
  ],
  [
    'Every change is kept',
    'Each request is saved as a version in your own words. Try an older one, and restore it if you prefer it.'
  ],
  [
    'Connect your tools',
    'Take payments with Stripe or Paystack, build from Jira, Linear and Notion, watch errors in Datadog and Sentry, save data with Neon.'
  ],
  [
    'Save to GitHub',
    'Back your project up to GitHub in one step, or open a project you already have there.'
  ],
  [
    'Keys stay private',
    'Passwords and API keys live in a private file on your computer and are never published into the page.'
  ],
  [
    'Notes for the AI',
    'Write down your brand, tone and house rules once. Forge reads them before every request.'
  ]
]

// Official marks of some of Forge's connectors (from the app; see public/connectors/BRANDS.md).
export const CONNECTOR_LOGOS = [
  ['stripe', 'Stripe'],
  ['linear', 'Linear'],
  ['atlassian', 'Jira'],
  ['datadog', 'Datadog'],
  ['notion', 'Notion'],
  ['neon', 'Neon']
]
export const MORE_CONNECTORS = 8

// The AI tools Forge runs on, as tiles like the connector logos (marks in public/ai, see BRANDS.md there).
export const AI_LOGOS = [
  ['claude-code-tile', 'Claude Code'],
  ['chatgpt-tile', 'ChatGPT (Codex)'],
  ['deepseek-tile', 'DeepSeek'],
  ['gemini-tile', 'Gemini']
]

export const appIncludes = [
  'Every feature, with unlimited projects',
  'Mac, Windows and Linux',
  'Runs on your own Claude, ChatGPT, DeepSeek or Gemini plan or API key: no AI fees from Forge',
  'Open-source code you can read and change'
]

export const hostingPlans = [
  {
    name: 'Hosting',
    price: '$0',
    note: 'per month',
    items: [
      'Publish 1 site to a free Forge address',
      'Visitor analytics',
      'Server code up to 3 MB per site',
      '100,000 server requests a month',
      'Never charged: over the limit, server code pauses until next month'
    ]
  },
  {
    name: 'Hosting Pro',
    price: '$9',
    note: 'per month',
    items: [
      'Everything in Hosting',
      'Host up to 3 sites. Each additional site is $3 a month',
      '2 custom domains, like www.bakery.com, with https set up for you',
      'Server code up to 10 MB, for bigger apps',
      '2 million server requests a month, 20 times more',
      'Extra use at $1 per million requests, with a spending limit you choose',
      'Cancel any time'
    ]
  }
]

export const faqs = [
  [
    'Is Forge really free?',
    'Yes. Forge is free for Mac, Windows and Linux, and its source is on GitHub. The AI runs on the Claude, ChatGPT, DeepSeek or Gemini plan you already have. Forge hosting is an optional extra for when you want your site online without setting it up yourself.'
  ],
  [
    'Do I need to know how to code?',
    'No. You describe changes in plain words and Forge does the rest. The code is there if you’re curious, but you never have to touch it.'
  ],
  [
    'What do I need to run Forge?',
    'A Mac, Windows or Linux computer and a Claude, ChatGPT, DeepSeek or Gemini account (or an API key). During setup Forge installs everything else it needs, including the AI tools, and walks you through signing in.'
  ],
  [
    'Does Forge charge for the AI?',
    'No. The AI runs on your own Claude, ChatGPT, DeepSeek or Gemini plan, so your limits are that plan’s limits. Forge shows how much you have left.'
  ],
  [
    'Who owns the website?',
    'You do. Every project is a folder of ordinary code on your computer. Save it to GitHub, host it with Forge, or host it anywhere else.'
  ],
  [
    'Can my site take payments or have accounts?',
    'Yes. Add a connector: Paystack or Stripe for payments, Cashiar for selling products and bookings, and Neon for saving data, photos and files, and for visitor accounts.'
  ],
  [
    'Can I open a project I already have?',
    'Yes. Open any project from GitHub and Forge works out how to run it, then shows it in the preview like any other site.'
  ]
]
