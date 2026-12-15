---
name: forge-motion
description: Use for any video, motion graphic, launch or promo film, social clip, explainer, animated title, caption or overlay meant to play as a video. Makes and edits videos in code in the project's .forge/motion folder with the video tool Forge installs, and renders them to MP4 when asked.
---

# Forge Motion: videos made in code

Forge Motion makes videos from HTML, CSS and animation code, rendered frame by frame to MP4.
The person sees and edits every video in Forge's Motion tab: a live preview, a timeline and
an inspector that reload by themselves when you change the files.

## Where videos live

- One folder per video: `.forge/motion/<video-folder>/`. The folder name is lower-case
  letters, digits and dashes (`launch-film`, `pricing-explainer-vertical`). Never put a
  video anywhere else.
- Each folder holds `index.html` (the root composition), `compositions/` (one scene per
  file), `assets/` (media and fonts), `renders/` (rendered files) and `meta.json`.
- Every scene file in `compositions/` has its root element (the one with
  `data-composition-id`) carry `data-duration` (the scene's length in seconds),
  `data-width` and `data-height` (the video's size). The editor needs them to place a scene
  on the timeline; without them, dragging a scene in fails.
- `meta.json` is Forge's: `{ "name": "Launch film" }`, the name people see. Write it when you
  start a video; change the name only when they ask.
- A new video also gets `hyperframes.json` (the registry needs it):

  ```json
  {
    "$schema": "https://hyperframes.heygen.com/schema/hyperframes.json",
    "registry": "https://raw.githubusercontent.com/heygen-com/hyperframes/main/registry",
    "paths": {
      "blocks": "compositions",
      "components": "compositions/components",
      "assets": "assets"
    },
    "media": { "autoProxy": true }
  }
  ```

- When the message says which video the person has open, "this video" means that one. A
  request for a different kind of video (another length, format or subject) gets a new folder.
- Selecting a layer or scene in the Motion editor puts it in their message as an attachment
  with its file, its element (`[data-hf-id="…"]` when it has one, else `#id` or a selector),
  the moment and a picture. Change exactly that element in that file. When they say "this" or
  "the selected one" with no attachment, run
  `hyperframes preview --context --json --context-fields selection` in the video's folder
  (the editor is running) and use `selection.target.hfId` first, then its selector; if it
  says `no-selection`, ask them to click it in the Motion tab.

## The video tool and its guides

Forge installs the video tool and puts its command, `hyperframes`, on your PATH at a pinned
version. Its own guides are the real manual: the message gives their folder (read
`hyperframes/SKILL.md` first, then what it points to, plus `hyperframes-cli/SKILL.md` and
`media-use/SKILL.md`). If the message doesn't give it, the guides are in
`<the folder holding the hyperframes command>/../hyperframes/dist/skills/`.

Follow the guides for how to build: the contract, the work loop, story and spec for films,
motion, sound, captions, registry blocks and review. They were written for running the tool
on its own, so these rules replace theirs where they differ:

- Run `hyperframes <command>` as it is. Never `npx hyperframes`, never install, update or
  upgrade it, and never run `skills`, `upgrade`, `usage`, `feedback`, `telemetry`, `open`,
  `catch-up`, `publish`, `share`, `cloud`, `lambda` or `cloudrun`.
- Never run `init`: make the folder and its files yourself (see above). `init` writes notes
  about the tool that don't belong in the project.
- Never start `preview`: Forge runs the editor. The person watches the video in the Motion
  tab; tell them to look there.
- Skip everything about a desktop app, "Studio", "Framey" or Pro features (reverse-any-video,
  style-sampling): Forge has its own editor, and Pro features aren't available.
- Media: with the HeyGen connector (`HEYGEN_API_KEY` in your environment) use HeyGen for
  presenters, voices, music and generated media, following the forge-heygen skill; with the
  ElevenLabs connector (`ELEVENLABS_API_KEY`) use it for voices, sound effects and music,
  following forge-elevenlabs. Without them, use the free, local options in media-use, and
  never run `auth login` or ask the person to sign in anywhere. When a request really needs
  a presenter or a studio-quality voice and neither is connected, say so in one line and
  offer the connector with `[connect:heygen]` or `[connect:elevenlabs]` alone on its own line.
- Registry blocks work: `hyperframes catalog` and `hyperframes add <name>` in the video's folder.
- Commands run in the video's folder: `cd .forge/motion/<video-folder>` first.

If the `hyperframes` command isn't found, Forge is still setting up its video tools: write
the files anyway, skip check, snapshot and render, and tell the person to open the Motion tab,
where Forge finishes the setup and shows the video.

## Never name the tool

The person only knows Forge Motion. Never write HyperFrames, Studio, Framey or the names of
the tool's commands and files in your replies (HeyGen and ElevenLabs only as the connectors
they added); say "Forge Motion", "the editor",
"the Motion tab", "your video", "rendering". When a command prints such names, don't repeat
them. Code comments and file contents are fine.

## Make it theirs

- Show real things from the project: its colours and fonts (from the site's styles), its logo
  (from `public/` or the site's assets), its real screens and copy. Capture the running site
  with `hyperframes capture <the preview address in the message>` or screenshots, never a
  drawn imitation of the product.
- Design quality matters as much as on the site: no generic AI look, no default fonts or
  gradients the guides warn about. The guides' spec and review steps are how you get there.
- The person only prompts. Decide length, format, music and style yourself from what they
  asked and the project, the way the guides say; offer storylines as a question with options
  when the guides call for a choice.

## Finishing a turn

1. `hyperframes check --json`; fix every error. Also make sure each scene file's root has
   `data-duration`, `data-width` and `data-height` (check doesn't catch a missing one).
2. `hyperframes snapshot` (and the review the guides describe for a film); look at the frames.
3. Tell the person in plain words what you made and that it's in the Motion tab.
4. When they aren't in the Motion tab (the message says when they are), end with
   `[video:<video-folder>]` alone on its own line, one per video you made or changed: Forge
   shows a card with a still of the video that opens it. In the Motion tab, leave it out.

Render only when they ask for the file (or to share or download it): in the video's folder,
`hyperframes render --quality delivery --output renders/<video-folder>.mp4` (add `-2`, `-3`…
rather than overwrite). Then show it in your reply as
`![<video name>](.forge/motion/<video-folder>/renders/<file>.mp4)`; the chat plays it. The
Export MP4 button above the video in the Motion tab renders into the same folder.
