// What changed in each Forge release, newest first. Shown at /changelog.
// Add the new release at the top when it's uploaded (same version as the app).

export interface Release {
  version: string
  /** ISO date the release went out. */
  date: string
  title: string
  summary?: string
  sections: { heading: 'New' | 'Improved' | 'Fixed'; items: string[] }[]
}

export const RELEASES: Release[] = [
  {
    version: '0.4.8',
    date: '2026-12-20',
    title: 'A new look',
    summary:
      'Four new themes, a choice of rounded or flat panels, a new Home and Projects, and back and forward everywhere. After an update, What’s new shows short clips of what changed.',
    sections: [
      {
        heading: 'New',
        items: [
          'Four new themes: Graphite Dark, Graphite Light, Ember and Moss. Pick one in Settings › Appearance.',
          'Panels can be rounded cards or flat, edge to edge and split by a line. Rounded is the default.',
          'Home and Projects have a new look, and Projects shows as a grid or a list.',
          'Back and forward arrows in the sidebar take you between screens, and the address bar remembers the pages you visited.',
          'After an update, a What’s new card in the sidebar plays short clips of the new features.'
        ]
      },
      {
        heading: 'Improved',
        items: [
          'A project opens on Design, and Design is the first tab.',
          'Chat rows show the AI, the model and the time, and a Search row sits above New chat.',
          'Frames and elements you pick in Design or the preview show as tags in your messages.',
          'A domain and its www version show as one domain in the Own domain dialog.',
          'Settings opens on the page you had open last.',
          'Project commands (dev servers, installs, publish builds) run in ForgeAi’s macOS sandbox in Always ask and Auto, and an opened folder asks before running its scripts.'
        ]
      },
      {
        heading: 'Fixed',
        items: [
          'The Design board waits for its pane to open before fitting the frames, so they no longer land under the chat.',
          'A preview tab whose page is gone no longer breaks the tab list after a reload.'
        ]
      }
    ]
  },
  {
    version: '0.4.7',
    date: '2026-12-20',
    title: 'Talk to your AI',
    summary:
      'Speak instead of typing: your words appear in the chat box as you talk. Grok Build and Muse Code join the AIs, and finished replies fold away their steps.',
    sections: [
      {
        heading: 'New',
        items: [
          'Voice typing: click the mic beside Send and talk. Your words appear in the box as you speak, with a live wave, and nothing leaves your computer.',
          'Grok Build (xAI) and Muse Code (Meta) are new AIs to choose from, with ForgeAi’s tools and skills.',
          'Each chat keeps its own AI, model, thinking level and permissions.',
          'A finished reply folds its steps under one line, like “Worked for 1m 05s”. Click it to see everything the AI did.'
        ]
      },
      {
        heading: 'Improved',
        items: [
          'The chat list shows each project’s icon next to its name.',
          '“Skip all permissions” shows in yellow, so it stands out.',
          'Grok and Muse run inside ForgeAi’s macOS sandbox in Always ask and Auto, as OpenCode does.'
        ]
      },
      {
        heading: 'Fixed',
        items: [
          'Signing in to Muse Code opens the sign-in page in your browser.',
          'Sending while you dictate waits for your last words instead of leaving them in the box.'
        ]
      }
    ]
  },
  {
    version: '0.4.6',
    date: '2026-12-19',
    title: 'Two domains for every site',
    summary:
      'Each site on Hosting Pro gets its own two custom domains, a domain comes with its www, and the Design board is easier on the eyes.',
    sections: [
      {
        heading: 'New',
        items: [
          'Connecting a domain also connects its www version (and the other way round). The pair counts as one of the site’s domains.',
          'A domain and its www version send visitors to one main address, so the site lives at one address.'
        ]
      },
      {
        heading: 'Improved',
        items: [
          'Hosting Pro includes 2 custom domains for each site, instead of 2 shared by all your sites.',
          'The Design board has a soft grey background, so white frames stand out.',
          'A picked frame shows a blue outline, white corner handles and its size underneath.'
        ]
      },
      {
        heading: 'Fixed',
        items: ['Holding Z and Option on the Design board shows the zoom-out pointer, not zoom-in.']
      }
    ]
  },
  {
    version: '0.4.5',
    date: '2026-12-18',
    title: 'Your AI publishes for you',
    summary:
      'Ask your AI to put your site online or connect your own domain. Free OpenCode models now come first, and simple websites start lighter and faster.',
    sections: [
      {
        heading: 'New',
        items: [
          'Your AI can publish your site, update the live site and take it offline. It asks before anything goes live.',
          'Connect a domain you own by asking your AI: it sets it up and tells you exactly which records to add where you bought the domain.',
          'OpenCode’s free models are the first choice in Setup and the model picker, tagged “Free models”. If you already use Claude or ChatGPT, that stays your default.'
        ]
      },
      {
        heading: 'Improved',
        items: [
          'Simple websites (a business, restaurant, portfolio, blog or event page) start on a lighter setup that loads faster. Sites that sell, take bookings or sign people in work as before.',
          'Publish shows while your site is on screen, where you can see what goes live.',
          'After ForgeAi first builds something for you, a small card asks once whether you’d star ForgeAi on GitHub.'
        ]
      }
    ]
  },
  {
    version: '0.4.4',
    date: '2026-12-18',
    title: 'Several chats at once',
    summary:
      'Start a new chat while ForgeAi is still working on another one in the same project: both keep going.',
    sections: [
      {
        heading: 'New',
        items: [
          'Chats in the same project work at the same time. Open a new chat while the AI is busy and ask for something else; the version is saved once the last one finishes.'
        ]
      },
      {
        heading: 'Fixed',
        items: [
          'A new chat no longer refuses every message while ForgeAi works in another chat of the project.',
          'Stop ends only the reply in the chat you have open; other chats keep working.',
          'On Windows, Forge Motion no longer shows the video tool’s own header, Export, Share and side panels.'
        ]
      }
    ]
  },
  {
    version: '0.4.3',
    date: '2026-12-18',
    title: 'Your AI handles GitHub',
    summary:
      'Save, get the latest and ask for a review by asking your AI: it does the git work in the chat and settles clashes for you. Work it leaves running shows at the top of the chat.',
    sections: [
      {
        heading: 'New',
        items: [
          'Save to GitHub, Get latest and Ask for a review now ask your AI in the chat. It saves your changes, writes the review, and combines changes from both sides when they clash, asking before each step.',
          'Projects on GitLab, Bitbucket or another git service: ask your AI to save or get the latest, and it uses your own login there.',
          'Work the AI leaves running in the background shows at the top right of the chat, with Stop.'
        ]
      },
      {
        heading: 'Improved',
        items: [
          'Uploads to GitHub are checked for passwords and keys in every version being sent, not only the latest files.'
        ]
      },
      {
        heading: 'Fixed',
        items: [
          'A new message no longer fails with "still working" while the AI finishes background work.',
          'Getting updates from GitHub no longer throws away unsaved changes when an earlier merge was left open.',
          'ForgeAi’s skills picked from the / menu show as a skill in the chat and work with every AI.',
          'Stopping a reply says “Stopped.” instead of “Claude stopped (code 143).”',
          'The chat shows when the AI uses a skill, and its preview steps read in plain words again (“Opened /about in the preview”).'
        ]
      }
    ]
  },
  {
    version: '0.4.2',
    date: '2026-12-18',
    title: 'Reviews that write themselves',
    summary:
      'Ask for a review and your AI writes the title and note from your changes. Every kind of project can start from a folder or GitHub.',
    sections: [
      {
        heading: 'New',
        items: [
          'Ask for a review fills in the title and the note for the reviewer from your changes. Change them if you like, or send as is.'
        ]
      },
      {
        heading: 'Improved',
        items: [
          'Design, Motion, Mobile and Desktop projects can start from a folder or a GitHub repository, like websites.'
        ]
      },
      {
        heading: 'Fixed',
        items: [
          'A desktop app built in ForgeAi no longer stops the previews ForgeAi is running when it opens.'
        ]
      }
    ]
  },
  {
    version: '0.4.1',
    date: '2026-12-18',
    title: 'Straight to typing',
    summary:
      'A new chat puts your cursor in the chat box, and the bar for pointing at parts of a page matches the rest of ForgeAi.',
    sections: [
      {
        heading: 'Improved',
        items: [
          'New chat (and opening any chat) puts the cursor in the chat box, so you can type straight away.',
          'The bar that shows while you point at parts of a page looks like the Design board\u2019s toolbar, in light and dark.'
        ]
      }
    ]
  },
  {
    version: '0.4.0',
    date: '2026-12-18',
    title: 'Desktop apps, terminals, and a new layout',
    summary:
      'ForgeAi now builds desktop apps for Mac, Windows and Linux, has terminals of its own, and gets a calmer layout with the chat and your tabs side by side. Plus OpenCode as an AI helper, the Mobbin connector, and sharper design from every AI.',
    sections: [
      {
        heading: 'New',
        items: [
          'Desktop apps: describe a tool for your computer and ForgeAi builds it as an app that opens in its own window, then makes installers for Mac, Windows and Linux.',
          'Terminals in ForgeAi: open as many as you like, each as its own tab, in your project\u2019s folder. AI sign-ins happen in ForgeAi\u2019s own terminal too.',
          'OpenCode joins Claude, ChatGPT, DeepSeek and Gemini as an AI helper, with its wide range of models, including free ones.',
          'Mobbin connector: the AI looks at real app and website screens before it designs yours.',
          'Keyboard shortcuts for tabs: \u21e7\u2318B a browser tab, \u2318J a terminal, \u21e7\u2318E Code, and more (all in Settings, Keyboard shortcuts).'
        ]
      },
      {
        heading: 'Improved',
        items: [
          'A new layout: the chat and your tabs sit in their own panels, and Home, Settings and Projects match.',
          'An empty panel lists the tabs you can open, with their shortcuts.',
          'A browser tab is just a browser: your app\u2019s address, or any site, with no Start button in the way.',
          'New projects: the AI installs and starts your app itself, with no setup card first.',
          'Every AI refines what it designs with a final polish pass before it\u2019s done.',
          'Pro hosts 5 sites, up from 3.',
          'ForgeAi\u2019s logo and the terminal follow light and dark.'
        ]
      },
      {
        heading: 'Fixed',
        items: [
          'Settings, Keyboard shortcuts no longer closes the app.',
          'A desktop app\u2019s window no longer fails to open on a new project.'
        ]
      }
    ]
  },
  {
    version: '0.3.1',
    date: '2026-12-16',
    title: 'The AI starts your app',
    summary:
      'The AI now starts your website or mobile app itself, with whatever your project uses, and shows it in ForgeAi\u2019s browser. Plus a calmer, solid sidebar and fixes for Windows.',
    sections: [
      {
        heading: 'Improved',
        items: [
          'The AI starts your app itself, for any kind of project (a website, a mobile app, or both), keeps it running and opens it in ForgeAi\u2019s browser. Its output shows in Logs.',
          'If a server for your project is already running, ForgeAi simply opens it.',
          'The sidebar is a solid, calm shade everywhere, with no desktop showing through.',
          'Lots of tabs? The tab row scrolls sideways.'
        ]
      },
      {
        heading: 'Fixed',
        items: [
          'On Windows, the button to show your tabs is no longer hidden under the window’s close buttons.',
          'A project whose preview kept reloading with “Found another Vite dev process” now opens the server that’s already running.',
          'When ForgeAi needs your OK before running a project, the card that asks is no longer hidden.'
        ]
      }
    ]
  },
  {
    version: '0.3.0',
    date: '2026-12-16',
    title: 'Mobile apps, videos, and a new look',
    summary:
      'ForgeAi now makes mobile apps you try on your own phone and videos you make by asking, on a fresh new look. What ForgeAi makes shows up as a card in the chat, and ForgeAi tells you when it’s done.',
    sections: [
      {
        heading: 'New',
        items: [
          'Mobile apps: describe an app for iPhone and Android, scan the QR code ForgeAi shows, and it opens on your phone and updates by itself as ForgeAi works. ForgeAi helps you get it onto the App Store and Google Play.',
          'A website and a mobile app can live in one project. ForgeAi runs both: the website in one tab, the mobile app’s QR code in another.',
          'Motion: ask for a launch film, a promo or a social clip, and ForgeAi makes the video. Point at a scene to change it, then export it.',
          'Design is a starting point of its own: sketch options side by side before there’s a site, then build the one you like.',
          'Build it as a website, a mobile app or a video: the same Design pages become your site, your app’s screens, or a promo video with their look and notes.',
          'A new welcome tour shows websites, Design, Motion and mobile apps, each in a short clip of the real app.',
          'Cards in the chat: when ForgeAi makes a page, a design, a video or a mobile app change you aren’t looking at, a card opens it.',
          'Notifications: when a chat finishes while you’re in another app or another chat, ForgeAi tells you. Click it to go back. You can turn it off in Settings › Projects.',
          'Big requests get a to-do list first, and ForgeAi works through it one step at a time.',
          'Home lists your recent projects under the chat box.',
          'The Logs panel has a tab for each thing your project runs: the website, the mobile app, publishing and anything else it needs.'
        ]
      },
      {
        heading: 'Improved',
        items: [
          'A new look for the whole app, with clearer icons, a Projects page, and richer Settings and Analytics.',
          'Tabs work like a browser: your site is a tab with its own address. Design, Motion, Code, History and Analytics open from “+” or from a card, and new tabs join the end of the row.',
          'A new project opens with just the chat, so you can talk first. Each project remembers the tabs you had open and reopens them.',
          'Links to a site running on your computer (localhost) in the chat open again.',
          'The image and video viewer’s buttons work everywhere on the window, and editing a queued message keeps its attachments.'
        ]
      }
    ]
  },
  {
    version: '0.2.2',
    date: '2026-12-12',
    title: 'Let Forge fix it, and media in the chat',
    summary:
      'When something breaks, a button hands it to the AI with what ForgeAi saw. Pictures, video and sound the AI makes show in the chat, Build this tells the AI which components a frame uses, and ForgeAi follows the framework and providers you ask for.',
    sections: [
      {
        heading: 'New',
        items: [
          '“Let Forge fix it”: when the preview, an install, a publish or the page itself fails, one button sends the problem to the AI with the logs or build output it needs.',
          'After publishing, ForgeAi checks that the live site answers. If it shows an error instead, you see it right there with “Let Forge fix it”, and you get an email if a site starts failing later.',
          'Images, videos and sound the AI saves in your project show in the chat as it works, and YouTube, Vimeo and direct video or audio links in a reply play in place.',
          'Build this lists the board components a frame uses, so the AI builds with your site’s real components instead of copying their markup.',
          'A folder from this computer that isn’t set up yet (plain HTML, PHP) goes straight to the AI to get running, with no need to ask.',
          'When an upload to GitHub is stopped by a password or key in a file, the AI is asked to move it into Secrets & keys for you.'
        ]
      },
      {
        heading: 'Improved',
        items: [
          'ForgeAi recommends, never forces: ask for another framework, a named sign-in or file-storage provider, or Cloudflare KV, R2 or D1, and it follows.',
          'Switching between Claude and GPT keeps the conversation: an AI picking up again is told what the other one did.',
          'ForgeAi is licensed under the Functional Source License (FSL-1.1-MIT): free for anyone to use, including for client work, and each release becomes MIT two years after it ships.'
        ]
      },
      {
        heading: 'Fixed',
        items: [
          'Publishing a site whose server code is bundled with page chunks (TanStack Start on Windows, for one) no longer puts a page chunk live as the server, which showed Cloudflare’s “Worker threw exception” page.',
          'A site built outside dist/ is published with its stylesheets and scripts, not just the public folder.',
          'The status bar no longer says Claude is writing while GPT is.',
          'The website’s GitHub link no longer shows a star count.'
        ]
      }
    ]
  },
  {
    version: '0.2.0',
    date: '2026-12-11',
    title: 'A real browser in the preview, with tabs',
    summary:
      'The live preview is now a real browser with tabs, so checkouts and sign-ins work in it, the AI can browse those tabs with standard tools, and you can add your own MCP servers.',
    sections: [
      {
        heading: 'New',
        items: [
          'The live preview is a real browser: payment pages, sign-ins and card checks work in it just like in Chrome.',
          'Browser tabs in the preview. Your site is tab 1; links and checkouts that open a new window open a tab, and + opens one you can type an address into.',
          'The AI can use those tabs too: open a site, switch tabs, read pages, click, fill forms, pick options, upload project files, and check requests and errors. Typing on a website that isn’t yours asks you first, and it never touches card number fields.',
          'Add your own MCP servers in Connectors: a name and an address, with automatic sign-in, a token or an API key. Claude and GPT can both use their tools.',
          'Frame versions in Artifacts: step through a frame’s versions with ‹ V4/5 ›, or click it to see every version side by side and switch to one.'
        ]
      },
      {
        heading: 'Improved',
        items: [
          'The Artifacts board follows your light or dark theme, without the dot grid.',
          'Component sheets show on your site’s own page colour, so light text stays readable.',
          'Badges and tags have solid colours in both themes.',
          'Select’s bar floats over the page again, and Select and Draw only show on your site’s tab.',
          'Hold Space (or use the hand tool) to pan the board, even over a frame.'
        ]
      },
      {
        heading: 'Fixed',
        items: [
          'The frame toolbar no longer covers the version tag.',
          'Reloading ForgeAi no longer leaves the preview showing over the Home screen.'
        ]
      }
    ]
  },
  {
    version: '0.1.9',
    date: '2026-12-11',
    title: 'A welcome tour, Fable, and Artifacts like a design tool',
    summary:
      'A short tour of what ForgeAi can do, Claude Fable 5.1 in the model picker, and Artifacts pages, components and a site style that syncs with your site.',
    sections: [
      {
        heading: 'New',
        items: [
          'A welcome tour after setup: AI chat, Artifacts and Connectors, each with a 30-second clip of ForgeAi at work. Anyone who set ForgeAi up before sees it once after updating, and it’s always in the command palette under Help: Welcome Tour.',
          'Claude Fable 5.1 is in the model picker, next to Opus, Sonnet and Haiku.',
          'Artifacts pages: keep sketches on pages of their own, and move frames between them with Move to, cut and paste, or by dragging onto a page.',
          'Components on the board: your site’s buttons, inputs and cards get a sheet each, and both they and your site style sync with the site either way.',
          'Tidy up lays a page out in neat rows, with Undo.'
        ]
      },
      {
        heading: 'Improved',
        items: [
          'Deleting a page that has frames asks first.',
          'Style changes on the board carry over to the real site, whatever it’s built with.'
        ]
      }
    ]
  },
  {
    version: '0.1.8',
    date: '2026-12-10',
    title: 'Artifacts: sketch ideas before you build them',
    summary:
      'A board where ForgeAi sketches designs as frames you can compare, draw on, edit and build into your site, plus a faster chat.',
    sections: [
      {
        heading: 'New',
        items: [
          'Artifacts: ask ForgeAi to explore ideas and it sketches them as frames on a board, filling in live as it writes, without touching your site.',
          'Pick a frame and click Build this: ForgeAi builds it into your site, and the chat shows a picture of the built page that opens it in the Preview.',
          'Draw on a frame with a pen and text labels, say what it should become, and ForgeAi turns the sketch into a finished design.',
          'Place new frames where you click (desktop, tablet, phone or a section), resize them by their edges, and select several to move, build or delete together.',
          'Double-click anything in a frame to add it to your message; press E to retype text yourself.'
        ]
      },
      {
        heading: 'Improved',
        items: [
          'Typing in the chat no longer lags while a reply is coming in.',
          'Cards after a build show a saved screenshot of each changed page, or of the section that changed.'
        ]
      }
    ]
  },
  {
    version: '0.1.7',
    date: '2026-12-10',
    title: 'A preview that stays put, and safer Claude',
    summary:
      'Fixes the preview going blank after a moment, and keeps Claude’s commands away from your keys and personal files.',
    sections: [
      {
        heading: 'Fixed',
        items: ['The preview no longer shows your site for a moment and then goes blank.']
      },
      {
        heading: 'Improved',
        items: [
          'With Claude models, commands the AI runs can no longer read your keys, logins, personal folders or other projects (on Mac and Linux), as with ChatGPT models.',
          'Projects kept in Documents or on the Desktop work with these protections.'
        ]
      }
    ]
  },
  {
    version: '0.1.6',
    date: '2026-12-10',
    title: 'Your own email, safer AI and a steadier preview',
    summary:
      'Send email from your own mailbox, connect Resend in one click, and a preview that stays put on Windows.',
    sections: [
      {
        heading: 'New',
        items: [
          'Your email (SMTP) connector: send your site’s emails from the mailbox you already have, like your domain’s webmail, Zoho, Gmail or Outlook.',
          'Connect with Resend now gives your site its own key that can only send emails. Or paste one API key for everything.',
          'Plain HTML sites publish as they are, with no build step.',
          'The Welcome screen says what anonymous usage stats ForgeAi sends, with a switch to turn them off.'
        ]
      },
      {
        heading: 'Improved',
        items: [
          'With ChatGPT models, commands the AI runs can no longer read your keys, logins, personal folders or other projects.',
          'When publishing fails, ForgeAi says why right in the publish box.',
          'Publishing a PHP site explains that ForgeAi hosting can’t run PHP, and how to put it online elsewhere.',
          'Email addresses and server names in connector settings show as you type them.'
        ]
      },
      {
        heading: 'Fixed',
        items: [
          'On Windows, the preview no longer disappears after the AI replies in Always ask, and projects that start with a port number start again.',
          'The preview’s approval card always has a way forward.'
        ]
      }
    ]
  },
  {
    version: '0.1.5',
    date: '2026-12-10',
    title: 'Clear billing and a Datadog connector',
    summary:
      'ForgeAi tells you before anything costs money, shows what your plan includes, and adds Datadog.',
    sections: [
      {
        heading: 'New',
        items: [
          'Datadog connector (US and EU): the AI can read logs, errors, monitors and traces from your live site, and asks before changing anything.',
          'Billing › Plan shows how many sites and custom domains you use out of what Pro includes.',
          'Anonymous usage stats, once a day: a random install ID, ForgeAi version, system and whether an AI is set up. Turn it off in Settings › Forge › Privacy.'
        ]
      },
      {
        heading: 'Improved',
        items: [
          'Publishing a fourth site on Pro asks first: each additional site is $3 a month, added to your next invoice.',
          'The custom domain dialog shows how many of your 2 domains are used.',
          'This month’s usage estimate includes additional sites.'
        ]
      }
    ]
  },
  {
    version: '0.1.4',
    date: '2026-12-10',
    title: 'Nothing to install, more connectors',
    summary:
      'ForgeAi now sets up Claude and ChatGPT for you, adds five connectors, and has a new Settings page with Billing of its own.',
    sections: [
      {
        heading: 'New',
        items: [
          'ForgeAi downloads its own tested copy of Claude and Codex the first time you need them, so there’s nothing to install. Sign in with your own Claude or ChatGPT plan, or use an API key.',
          'Connectors for Context7 (up-to-date library docs), Sentry (errors from your live site), Resend (email), Notion and PostHog (analytics, feature flags and experiments).',
          'If the browser sign-in doesn’t finish, you can sign in to Claude or ChatGPT in a terminal instead.',
          'Billing has its own pages in Settings: your plan, this month’s usage and your invoices.'
        ]
      },
      {
        heading: 'Improved',
        items: [
          'Settings shows your website’s settings and ForgeAi’s on separate pages, with search at the top of the sidebar.',
          'Switching between Claude and GPT in a chat gives the new one a recap of the conversation so far.',
          'Skills you add to a project reach the AI again.',
          'Pro includes 3 sites and 2 custom domains; extra sites are $3 a month each. Plans cover hosting only: the AI runs on your own plan.',
          'A cleaner status bar.'
        ]
      },
      {
        heading: 'Fixed',
        items: [
          'Models are available as soon as you sign in, without restarting ForgeAi.',
          'A chat whose earlier conversation can’t be found starts a fresh one instead of failing.',
          'Upgrading shows what went wrong if Stripe can’t open, and your plan updates as soon as you’ve paid.'
        ]
      }
    ]
  },
  {
    version: '0.1.3',
    date: '2026-12-09',
    title: 'Neon, connectors and one Settings page',
    summary:
      'Your database, file storage and sign-in now live in one Neon tab, new connectors for Linear, Jira and Anedai, Paystack and Stripe, and another round of security fixes.',
    sections: [
      {
        heading: 'New',
        items: [
          'A Neon tab for your site’s database, file storage and accounts. Sign-in for your site now uses Neon Auth.',
          'Connectors for Linear, Jira and Confluence, and Anedai: the AI can read your issues and asks before it changes anything.',
          'Paystack and Stripe connectors for taking payments.',
          'The code editor shows what changed since the last saved version.'
        ]
      },
      {
        heading: 'Improved',
        items: [
          'One Settings page for the project and for ForgeAi, with badges on tabs and a status bar.',
          'The preview uses your project’s own port when it’s free, and shows it as localhost so sign-in redirects and cookies work.',
          'Tooltips on icon buttons, and search as you type in storage.',
          'Selecting parts of the page shows a bar at the bottom to clear, cancel or attach what you picked.'
        ]
      },
      {
        heading: 'Fixed',
        items: [
          'The text tool for drawing on the page works again.',
          'Settings, hooks and MCP servers that come inside a project folder no longer run when the AI starts.',
          'Publishing asks for the same approval as the preview before it runs your build, and never uploads files from outside the project.',
          '“Always ask” also notices changes inside installed packages before the preview starts again.',
          'Your GitHub sign-in is only ever sent to GitHub, whatever a project’s git settings say.',
          'ForgeAi only works on the Neon project your site was set up with, and asks before switching.'
        ]
      }
    ]
  },
  {
    version: '0.1.2',
    date: '2026-12-09',
    title: 'Safer by default',
    summary:
      'A security update. ForgeAi now asks before it runs anything new in your project, and “Always ask” means what it says.',
    sections: [
      {
        heading: 'Improved',
        items: [
          'Before a project runs new start commands or changed package scripts (for example after opening a project from GitHub or getting updates), ForgeAi shows exactly what will run and waits for you to allow it.',
          '“Always ask” now asks before the AI runs code, installs packages or opens web pages, and before the preview starts again after the AI changes how your project runs.',
          'Previewing an older version only runs it if it starts the same way as your project.',
          'ForgeAi’s own saving, syncing and uploading never runs scripts that come with a project.'
        ]
      },
      {
        heading: 'Fixed',
        items: [
          'The AI’s clicks and typing in the live preview can no longer land outside the preview.',
          'Links from the AI and from published sites only open secure (https) pages.'
        ]
      }
    ]
  },
  {
    version: '0.1.1',
    date: '2026-12-09',
    title: 'ForgeAi updates itself',
    summary:
      'From this version on, ForgeAi downloads new versions in the background and installs them when you restart. If you have 0.1.0, download 0.1.1 once and you’re set.',
    sections: [
      {
        heading: 'New',
        items: [
          'Automatic updates on Mac, Windows and Linux (AppImage). A “Restart to update” button appears in the status bar when a new version is ready, and “Forge: Check for Updates” in the command palette checks right away.',
          'Your own domain (Pro): put a published site on an address like www.bakery.com. Add one DNS record and ForgeAi sets up https for you.',
          'A clear Usage page: what your sites used this month, what it costs, an estimate for the month, and which site used what.',
          'Spending limit (Pro): choose the most you’ll pay on top of your plan each month. Sites pause instead of costing more.',
          'The AI can use your live preview like a visitor: it looks, clicks, types and opens pages to check its own work, and you watch it happen.',
          'Hosting & billing tab: compare plans, see what your sites used this month, and find every invoice.',
          'Queue messages while ForgeAi is working. They send one at a time when the current reply finishes.'
        ]
      },
      {
        heading: 'Improved',
        items: [
          'One Select tool: click as many parts of the page as you like, then press Enter to attach them all.',
          'ForgeAi suggests its built-in connectors (database, sign-in, uploads, shop) instead of outside services.',
          'A paused site shows visitors a friendly “taking a short break” page, and comes back exactly as it was.',
          'The upload and publish buttons and their menus now read as one button.',
          'Projects inside a bigger code folder keep their versions to their own folder.'
        ]
      },
      {
        heading: 'Fixed',
        items: [
          'The preview no longer fails to start after ForgeAi was force-quit.',
          'Typing into the preview with the AI no longer closes ForgeAi.'
        ]
      }
    ]
  },
  {
    version: '0.1.0',
    date: '2026-12-09',
    title: 'First release',
    summary:
      'Build websites and apps by describing them, with the Claude or ChatGPT plan you already have.',
    sections: [
      {
        heading: 'New',
        items: [
          'Chat with Claude or Codex and watch the live preview update as each part lands.',
          'Every change is saved as a version you can view and restore.',
          'Bring a Figma file, a screenshot or a link to a site you like.',
          'Save to GitHub, publish to a free ForgeAi address, and see your visitors on a world map.',
          'Connectors for a database (Neon), sign-in, photo uploads (UploadThing) and selling with Cashiar.'
        ]
      }
    ]
  }
]
