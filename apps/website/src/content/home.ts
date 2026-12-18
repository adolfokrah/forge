// The homepage's words and lists: showcase, features, pricing and questions.

// Small line icons for the showcase lists, picked by what each point is about.
export const POINT_ICONS: [RegExp, string][] = [
  [
    /phone|qr code|app store/i,
    'M6.5 2.5h7a1 1 0 011 1v13a1 1 0 01-1 1h-7a1 1 0 01-1-1v-13a1 1 0 011-1z M9 15h2'
  ],
  [/window|installer/i, 'M3 4.5h14v11H3z M3 7.5h14 M5 6h.01 M7 6h.01'],
  [/video|film|clip/i, 'M3 4.5h14v11H3z M3 8h14 M7 4.5V8 M11 4.5V8 M15 4.5V8'],
  [/card|side by side/i, 'M3 4h14v12H3z M3 8h14 M8 8v8'],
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
    body: 'Type what you want in the chat box, the way you’d explain it to a friend. Add a photo, a screenshot or a link to a site you like. Forge builds it while you watch, and when it’s done a card in the chat opens what it made.',
    image:
      'Chat box with a typed request and an attached screenshot, the preview updating beside it',
    points: [
      'Attach photos, screenshots and PDFs',
      'Paste a link to a site you like as a starting point',
      'A card in the chat opens whatever Forge just made',
      'Switch between Claude, ChatGPT, DeepSeek and Gemini models, or choose from OpenCode’s wide range, including free options'
    ]
  },
  {
    id: 'design',
    title: 'Try ideas side by side',
    body: 'Not sure what you want yet? Ask for a few options. Forge sketches them on the Design board, next to each other, without touching your site. Change any of them by pointing and asking, then build the one you like.',
    image: 'The Design board with three layouts side by side, one picked',
    points: [
      'Several options side by side, in your own style',
      'Point at any part and say what to change',
      'Build the one you like into your site'
    ]
  },
  {
    id: 'phone',
    title: 'Make a mobile app, and try it on your phone',
    body: 'Describe an app for iPhone and Android. Forge builds it and shows a QR code: scan it and the app opens on your own phone, then updates by itself as Forge works. Need a website for it too? Both can live in one project.',
    image: 'A QR code that opens the app, beside a phone showing it',
    points: [
      'Scan a QR code to try it on your own phone',
      'It updates by itself while Forge works',
      'Get it ready for the App Store and Google Play',
      'A website and a mobile app in one project'
    ]
  },
  {
    id: 'desktop',
    title: 'Make a desktop app for Mac, Windows and Linux',
    body: 'Describe a tool for your computer: one that sorts your files, keeps your notes or works offline. Forge builds it and opens it in its own window, then clicks through it to check it works. When it’s ready, Forge makes installers you can share.',
    image: 'A photo sorting app open in its own window, with installers for Mac, Windows and Linux',
    points: [
      'Opens in its own window while Forge works',
      'Uses your files, menus and notifications',
      'Installers for Mac, Windows and Linux'
    ]
  },
  {
    id: 'motion',
    title: 'Make videos by asking',
    body: 'A launch film for your product, a promo for your shop, a clip for social media. Ask for it in the chat and Forge makes it in Motion. Point at a scene and say what to change, then export the video to share anywhere.',
    image: 'Motion playing a launch film, with the request and its video card',
    points: [
      'Launch films, promos, explainers and social clips',
      'Change a scene by pointing at it and asking',
      'Export a video file to share anywhere'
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
    'Forge works with Claude, ChatGPT (Codex), DeepSeek and Gemini through your own plan or API key. OpenCode also gives you a wide range of models, including free options. Provider limits or costs may apply.'
  ],
  [
    'Real code you own',
    'Every website and app is an ordinary project folder on your computer. Move it, copy it, host it anywhere.'
  ],
  [
    'Point at it',
    'Click any part of the preview, or draw on it, and say what to change. “Make this bigger” is enough.'
  ],
  [
    'Big jobs, step by step',
    'For a big request, Forge writes a short to-do list first, then works through it one step at a time so you can follow along.'
  ],
  [
    'Tells you when it’s done',
    'Working in another app or another chat? Forge sends a notification when a reply finishes. Click it to go straight back.'
  ],
  [
    'Every change is kept',
    'Each request is saved as a version in your own words. Try an older one, and restore it if you prefer it.'
  ],
  [
    'Pick up where you left off',
    'Your recent projects wait under the chat box on Home, and each one opens on the chat you were in.'
  ],
  [
    'Connect your tools',
    'Take payments with Stripe or Paystack, build from Jira, Linear and Notion, watch errors in Datadog and Sentry, save data with Neon.'
  ],
  [
    'See what’s running',
    'The Logs panel has a tab for each thing your project runs: the website, the mobile app, publishing and anything else it needs.'
  ],
  [
    'Save to GitHub',
    'Back your project up to GitHub in one step, or open a project you already have there.'
  ],
  [
    'Keys stay private',
    'Passwords and API keys live in a private file on your computer and are never published into the page.'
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

export const AI_LOGOS = [
  ['claude-code-tile', 'Claude Code'],
  ['chatgpt-tile', 'ChatGPT (Codex)'],
  ['deepseek-tile', 'DeepSeek'],
  ['gemini-tile', 'Gemini']
]

export const appIncludes = [
  'Every feature, with unlimited projects',
  'Mac, Windows and Linux',
  'Use your Claude, ChatGPT, DeepSeek or Gemini plan or API key, or choose from OpenCode models, including free options',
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
      'Host up to 5 sites. Each additional site is $3 a month',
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
    'Yes. Forge is free for Mac, Windows and Linux, and its source is on GitHub. It works with your Claude, ChatGPT, DeepSeek or Gemini plan, or you can choose from OpenCode’s models, including free options. Some models have their own usage limits or costs. Forge hosting is an optional extra for when you want your site online without setting it up yourself.'
  ],
  [
    'Do I need to know how to code?',
    'No. Forge is made for people with ideas, not code. You describe what you want in plain words and Forge picks sensible choices for you. The code is there if you’re curious, and you can steer the details if you know them, but you never have to.'
  ],
  [
    'What do I need to run Forge?',
    'A Mac, Windows or Linux computer and a Claude, ChatGPT, DeepSeek or Gemini account (or API key), or OpenCode for access to a wide range of models, including free options.'
  ],
  [
    'Does Forge charge for the AI?',
    'Forge does not charge for AI use. You can use your existing Claude, ChatGPT, DeepSeek or Gemini plan, or choose a model through OpenCode, including free options. Limits or costs depend on the plan or model you choose.'
  ],
  [
    'What can I make with Forge?',
    'Websites and web apps, mobile apps for iPhone and Android, desktop apps for Mac, Windows and Linux, designs to compare before you build, and videos like launch films and promos. A website and a mobile app can share one project.'
  ],
  [
    'How do I try a mobile app?',
    'Forge shows a QR code. Install the free Expo Go app on your phone, scan the code, and your app opens on the phone. It updates by itself as Forge works. When it’s ready, Forge helps you get it onto the App Store and Google Play.'
  ],
  [
    'How do I share a desktop app?',
    'Ask Forge for installers. It makes one for the computer you’re on: a .dmg on a Mac, an .exe on Windows, an AppImage on Linux. Send it to anyone and they install your app like any other.'
  ],
  [
    'Who owns what I make?',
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
