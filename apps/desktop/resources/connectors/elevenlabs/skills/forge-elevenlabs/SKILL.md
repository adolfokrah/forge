---
name: forge-elevenlabs
description: Use when a video needs an ElevenLabs voiceover, sound effects or an original music track, or when a site feature should read text aloud, speak or turn speech into text, in a project with the ElevenLabs connector.
---

# ElevenLabs: voices, sound effects and music

`.env.local` has `ELEVENLABS_API_KEY`, the person's ElevenLabs API key, and Forge also puts
it in your environment. Each voice, sound and track uses characters or credits on their
ElevenLabs plan. Never print the key or write it into a file the site serves.

## In Forge Motion videos

- **Voiceovers.** The video tool's audio engine (`media-use`, see the forge-motion skill)
  uses ElevenLabs for voices when `ELEVENLABS_API_KEY` is set and no HeyGen key is: follow
  its voiceover steps. When the project also has HeyGen and the person asked for ElevenLabs,
  call ElevenLabs directly as below.
- **Directly**, for sound effects, music or a specific voice: a small Node script in the
  video's folder (never print the key), with the `xi-api-key` header on
  `https://api.elevenlabs.io`:
  - Voice: `POST /v1/text-to-speech/{voice_id}` with `{ "text", "model_id" }` returns MP3.
    List voices with `GET /v1/voices` and pick one that fits the brand.
  - Sound effect: `POST /v1/sound-generation` with `{ "text", "duration_seconds" }`.
  - Music: `POST /v1/music` with `{ "prompt", "music_length_ms" }`.
    Check current models and options in ElevenLabs' docs (https://elevenlabs.io/docs) first.
- Save results in the video's `assets/` folder and place them as `<audio>` clips the way the
  video tool's guides say (each with an `id`, timed to what happens on screen). Mix voice,
  music and effects so the voice stays clear.
- If a call says the plan is out of characters or credits, say so in plain words.

## Site features for visitors

Call ElevenLabs only from server code (`serverEnv('ELEVENLABS_API_KEY')`, see forge-server);
never send the key to the browser. Stream text-to-speech audio from a server route, cache
what was already spoken (the same text costs again otherwise), and rate-limit per visitor.
