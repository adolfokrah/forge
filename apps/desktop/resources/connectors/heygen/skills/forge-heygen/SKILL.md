---
name: forge-heygen
description: Use when a video needs an AI presenter (avatar), a HeyGen voice, music from HeyGen's catalog or generated images or footage, or when a site feature should make avatar videos for visitors, in a project with the HeyGen connector.
---

# HeyGen: presenters, voices and music

`.env.local` has `HEYGEN_API_KEY`, the person's HeyGen API key, and Forge also puts it in
your environment. Every generation uses API credits on their HeyGen account. Never print the
key or write it into a file the site serves.

## In Forge Motion videos

The video tool's media guide (`media-use/SKILL.md` in the guides folder the forge-motion skill
names) already works with a HeyGen API key: it reads `HEYGEN_API_KEY` from your environment.
Follow it for voiceovers (`--provider heygen`), music from the catalog (`--bgm-mode retrieve`),
image and icon search and `media-use generate` (presenters, footage, images). These rules
replace the guide's where they differ:

- Don't run `auth login`, `auth logout` or `billing` commands, and don't ask the person to
  sign in: the API key is how they pay. If a call says the key has no credits left, say so in
  plain words and ask them to add API credits in HeyGen.
- Use `--plan` before a big generation to check it, but don't quote prices unless asked.
- Presenters: write the script first and keep it short and natural; pick an avatar and voice
  that fit the brand (`media-use generate` lists voices). Place the result as a clip in the
  video like any footage.
- Save every result inside the video's folder (`assets/`); never rely on HeyGen's links.

## Site features for visitors

Call HeyGen only from server code (`serverEnv('HEYGEN_API_KEY')`, see forge-server) with the
`X-Api-Key` header; never send the key to the browser. Video generation is asynchronous:
start it on the server, return its id, and poll a server route until it's done. Check the
current endpoints and avatar and voice ids in HeyGen's docs (https://docs.heygen.com) before
writing code. Rate-limit per visitor: every video costs the person credits. Save finished
videos to storage (Neon storage if added) rather than showing HeyGen's expiring links.
