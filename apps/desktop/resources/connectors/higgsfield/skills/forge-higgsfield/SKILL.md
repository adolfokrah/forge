---
name: forge-higgsfield
description: Use when the person wants images or video generated for their site with Higgsfield - hero videos, product shots, backgrounds, banners, section images, social clips, or replacing placeholder images - in a project with the Higgsfield connector.
---

# Making images and video with Higgsfield

The Higgsfield tools (MCP) generate images and videos with the person's own Higgsfield plan. Every generation spends their credits, so Forge asks them before each tool call that generates. Read-only tools (listing models, checking a job) don't spend anything.

## How to work

1. **Plan before generating.** Decide what each asset is for, its shape and length: a hero video is wide (16:9 or 21:9), short (5-8 s), calm, and loops; product shots share one background and light; section images match the site's palette. Write a precise prompt: subject, setting, light, lens, mood, colours, and "no text, no logos".
2. **Generate the fewest assets that do the job.** One good hero video, not five tries. If the person asked for options, make 2-3 and say which you'd use.
3. **Save results into the project.** Generated files come back as URLs that may expire. Download each one into the site's public folder (for example `public/media/hero.mp4`, `public/media/products/mug-1.webp`) with a clear name, then use the saved file, never the remote URL.
4. **Make them web-ready.** Videos for backgrounds: muted, `playsInline`, `loop`, `autoPlay`, a poster image, `preload="metadata"`; keep them small (compress with ffmpeg if it's installed: H.264 MP4, CRF ~26, no audio). Images: WebP or AVIF at the sizes the layout needs, with `width`/`height` and real `alt` text.
5. **Respect reduced motion.** Show the poster instead of playing video when `prefers-reduced-motion: reduce`.
6. **Tell the person** what you generated, where it's used, and that it used their Higgsfield credits.

## Don'ts

- Don't put a person's likeness, brand logos or trademarks into generations unless the person asks and owns them.
- Don't loop generations to "find a better one" without asking: each try costs credits.
- Don't hotlink Higgsfield URLs in the site.
