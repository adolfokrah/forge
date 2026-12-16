---
name: forge-mobile
description: Use in a mobile app project (Expo / React Native): building screens, navigation, native features like the camera or notifications, styling, data, and getting the app ready for the App Store and Google Play.
---

# Mobile apps in Forge (Expo)

The project is an Expo app with Expo Router (`src/app/` holds the screens). Read the
project's `AGENTS.md` and Expo's skills (expo-overview, expo-router, expo-native-ui,
expo-data-fetching, expo-design-system and the rest) before writing code: Expo changes
every SDK release, so check the versioned docs for the `expo` version in `package.json`.

## How the person sees it

Start the dev server with Forge's `run_server` tool, named "Mobile app":
`npx expo start --port $PORT --host lan`. Forge keeps it running and shows a page with a QR
code in a browser tab. The person opens the app on their own phone in **Expo Go**, and it
reloads as you change files. They don't see it inside Forge, so:

- Never run the dev server in your own terminal (it stops when your reply ends); restart it
  with `run_server` and `restart: true` after changing `app.json` or packages.
- Never write `[preview:]` lines.
- Say in plain words what changed and what to tap on the phone to see it.

## Not a website

The mobile app is only a mobile app. Its web build (`react-native-web`, `expo start --web`,
pressing `w`) is not the person's website or web app:

- Never run, open, offer or publish it as "the web version", and never send the person to a
  `localhost` address to try the app.
- When they want a website or web app too, it's built with web tools (Vite or TanStack),
  never from this app's React Native code: either next to the app in this project (see
  "mobile app in a website project" in Forge's instructions: `apps/web`, `apps/mobile`, and
  each started with `run_server`: "Website" and "Mobile app"), or as its own Forge project.

## Keep it working in Expo Go

Expo Go only has Expo's own native modules. Unless the person needs more:

- Use Expo's modules: `expo-camera`, `expo-image-picker`, `expo-location`,
  `expo-notifications` (local notifications), `expo-haptics`, `expo-local-authentication`,
  `expo-file-system`, `expo-audio`, `expo-video`, `expo-sharing`, `expo-contacts` and so on.
- Install packages with `npx expo install <package>` (never `npm install` or `pnpm add`), so
  versions match the SDK.
- When something truly needs a library that isn't in Expo Go (Bluetooth, background tasks,
  remote push on Android, a native SDK), say plainly that it needs a test app built for
  their phone, and suggest the Expo connector if it isn't added. Don't add it silently.
- Native features need permission text in `app.json` (camera, photos, location,
  notifications) through the module's config plugin. Write it in the person's words: the
  App Store rejects apps without it.
- Never create or edit `ios/` or `android/`; configure everything in `app.json`.

## Design

Mobile apps follow the same quality bar as Forge's sites (forge-design, forge-copy): a real
look, not a template. Use safe areas, native-feeling navigation (stack and tabs from Expo
Router), touch targets of at least 44 points, dark mode when it fits, and the platform's
fonts unless the brand has its own (load them with `expo-font`).

## Before you finish

1. `npx tsc --noEmit` and `npx expo lint`; fix what they report.
2. `npx expo-doctor` after adding packages; fix what it reports.
3. Tell the person what to try on their phone.

## Builds and the stores

Building installable apps and releasing to the App Store and Google Play use Expo's build
service (EAS). That needs the Expo connector (`EXPO_TOKEN` in your environment): follow the
forge-expo skill. Without it, explain what the connector does and offer it with
`[connect:expo]` alone on its own line.
