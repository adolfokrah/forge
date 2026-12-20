# Website scenes

- `build-hero.py` makes `hero.html` (the hero video: someone picks the Strada sneaker shop's hero,
  Forge sketches three layouts on the Artifacts board, they pick one, retype its
  headline, Forge builds it, and they publish at strada.run). Record it with `./encode.sh hero.html ../public/hero/hero 1440 900`.
- `build-new-cards.mjs` makes the feature-card scenes (`card-*.html`: describe, figma, design,
  phone, motion, publish, visitors) in the app's current look, with the Strada shop as the
  example site. Run `node build-new-cards.mjs`, then render each to a still:
  `../../desktop/node_modules/.bin/electron still.mjs card-describe.html ../public/cards/describe.jpg 1000 800`.
- Describe, Figma, Publish and Visitors show pieces of the real app: screens in `assets/app/`,
  taken from the desktop app's end-to-end build with Strada's data stood in. To take them again:
  1. Render the Strada pages in `app-capture/strada/` with `still.mjs` (640 x 400; the phone
     one 195 x 422) and copy `assets/run-sunset.jpg` next to them.
  2. Build the app into a copy beside the dev app (`electron-vite build --outDir out-e2e`, with
     an `out-e2e/app` folder: see the desktop e2e notes), copy `app-capture/` to
     `apps/desktop/tests/capture/`, and run
     `CARDS_OUT=<dir> STRADA=<dir> FORGE_E2E_APP=$PWD/out-e2e/app npx playwright test -c tests/capture/playwright.config.ts`
     from `apps/desktop` (its windows open invisible, off screen).
  3. Save the shots as JPEGs in `assets/app/` (describe, figma-picker, publish, visitors) along
     with `strada-home.jpg` and `strada-sale.jpg`.
- Product photos are in `assets/` (credits in `assets/CREDITS.md`).

## Details

Animated product shots for the website, built from the Forge UI prototype
(`/prototype/index.html`) and recorded to video. Mocked, so every take is the same
and no AI time is used.

- `hero.html`: someone picks the hero and asks for other layouts; three frames are
  sketched on the Artifacts board, one is edited, built into the preview, then published. Open it in a browser to watch it.
- `record.mjs`: records a scene to frames. A scene sets `window.__scene.done = true`
  when it ends.

## The hero video (current)

The hero is the desktop app's hero clip (one chat for Strada: Design, then the website, a
mobile app and a promo ad), drawn with the app's real components. The photos and fonts load
from `assets/`; nothing is bundled into the app. Re-record it:

```sh
cd ../../desktop && npx electron-vite build --outDir out-hero && cd ../website/scenes
F=/tmp/hero-frames && rm -rf $F
../../desktop/node_modules/.bin/electron record.mjs "../../desktop/out-hero/renderer/index.html#record-tour/hero?brand=strada&assets=file://$PWD/assets/" $F 1440 900
# It prints "frames N seconds S": use N/S (about 26) as the input rate. The hero holds its
# last shot with no fade, so LAST can be the last frame; a tour clip fades out at the end, so
# for one of those stop at the last frame before the fade (the largest JPEG near the end).
# Cut on recorded frames (trim) before converting to 30 fps: -frames:v would count the
# 30 fps output frames and end the video early.
R=26.2; LAST=1306
ffmpeg -y -framerate $R -i $F/f%05d.jpg -vf "trim=end_frame=$((LAST+1)),fps=30,format=yuv420p" -c:v libx264 -preset slow -crf 24 -movflags +faststart -an ../public/hero/hero.mp4
ffmpeg -y -framerate $R -i $F/f%05d.jpg -vf "trim=end_frame=$((LAST+1)),fps=30" -c:v libvpx-vp9 -b:v 0 -crf 40 -row-mt 1 -an ../public/hero/hero.webm
ffmpeg -y -i $F/f0$LAST.jpg -quality 74 ../public/hero/hero-poster.webp
rm -rf ../../desktop/out-hero
```

## The old hero (prototype)

Re-record the old prototype hero (from this folder):

```sh
F=/tmp/hero-frames && rm -rf $F
../../desktop/node_modules/.bin/electron record.mjs hero.html $F 1440 900
# It prints "frames N seconds S"; use N/S as the input rate.
ffmpeg -y -framerate 20 -i $F/f%05d.jpg -vf "fps=30,format=yuv420p" -c:v libx264 -preset slow -crf 22 -movflags +faststart -an ../public/hero/hero.mp4
ffmpeg -y -framerate 20 -i $F/f%05d.jpg -vf fps=30 -c:v libvpx-vp9 -b:v 0 -crf 38 -row-mt 1 -an ../public/hero/hero.webm
ffmpeg -y -i "$F/$(ls $F | tail -1)" -quality 74 ../public/hero/hero-poster.webp
```
