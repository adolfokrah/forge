---
name: forge-runway
description: Use when the person wants video or images generated with Runway - turning a photo into a video, hero or product videos, banners, section images - or a site feature that generates media for visitors, in a project with the Runway connector.
---

# Making video and images with Runway

`.env.local` has `RUNWAYML_API_SECRET`, the person's Runway API key. Generations cost credits on their Runway developer account.

## Generating assets while building

Write a small script in `scripts/` and run it with Node (it reads the key from `.env.local`; never print the key):

```js
// scripts/runway.mjs: node --env-file=.env.local scripts/runway.mjs
import RunwayML, { TaskFailedError } from '@runwayml/sdk'
import { readFile, writeFile } from 'node:fs/promises'

const client = new RunwayML() // reads RUNWAYML_API_SECRET
try {
  const task = await client.imageToVideo
    .create({
      model: 'gen4_turbo',
      promptImage:
        'data:image/jpeg;base64,' + (await readFile('public/hero.jpg')).toString('base64'),
      promptText: 'Slow push-in, soft studio light, the sneaker turns slightly. No text.',
      ratio: '1280:720',
      duration: 5
    })
    .waitForTaskOutput()
  const res = await fetch(task.output[0])
  await writeFile('public/media/hero.mp4', Buffer.from(await res.arrayBuffer()))
} catch (e) {
  if (e instanceof TaskFailedError) console.error('Runway failed:', e.taskDetails)
  else throw e
}
```

- Install the SDK as a dev dependency (`@runwayml/sdk`). It handles the `X-Runway-Version` header, retries and polling.
- Check the current models and their options in Runway's docs (https://docs.dev.runwayml.com/guides/models.md) before picking one; model names change. Use text-to-image for stills, image-to-video to animate a still, text-to-video when there's no source image.
- **Output URLs expire.** Always download results into `public/` (for example `public/media/`) and use the saved files.
- Make them web-ready: background videos muted, `playsInline`, `loop`, `autoPlay`, a poster, small files (H.264, no audio); images as WebP/AVIF with sizes and `alt` text. Show the poster under `prefers-reduced-motion`.
- Generate the fewest assets that do the job, and tell the person what you made and that it used their Runway credits.

## Features that generate for visitors

Call Runway only from **server code** (`serverEnv('RUNWAYML_API_SECRET')`, see forge-server); never send the key to the browser. Start the task on the server, return its id, and poll a server route (`GET /v1/tasks/{id}` through the SDK) until it finishes. Rate-limit per visitor and cap durations: every request costs the person money. Download finished results to storage (Neon storage if added) rather than showing Runway's expiring URLs.
