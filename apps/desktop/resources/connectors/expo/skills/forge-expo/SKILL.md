---
name: forge-expo
description: Use in a phone app project with the Expo connector to build installable apps (test builds, App Store, Google Play), submit them to the stores, or send over-the-air updates with Expo's build service (EAS).
---

# Building and releasing with Expo (EAS)

`EXPO_TOKEN` is in your environment (and the project's `.env.local`): the person's Expo
access token. EAS CLI reads it, so commands run without a login. Never print the token.

Run EAS as `npx eas-cli@latest <command>` with `--non-interactive` (there's no terminal for
questions). Follow Expo's eas-app-stores, eas-workflows and eas-update skills for the steps;
these rules are Forge's on top.

## First time in a project

1. `npx eas-cli@latest whoami` checks the token works.
2. `npx eas-cli@latest init --non-interactive --force` links the project to their Expo
   account (it writes the project id into `app.json`).
3. Add `eas.json` with `development`, `preview` and `production` profiles (see the skills).
4. Set `ios.bundleIdentifier` and `android.package` in `app.json` from the app's name
   (for example `com.<their-name>.<app>`); ask once if they have a company domain.

## Test builds for their phone

- Android: a `preview` build with `"buildType": "apk"` installs from a link; share the
  build page's link and say to open it on the phone.
- iPhone: installing outside the App Store needs an Apple Developer account and their phone
  registered (`eas device:create` gives them a link to open on the phone). TestFlight is
  usually easier: a production build submitted to TestFlight.

## Store releases

Explain what the person needs before starting, in plain words:

- **App Store**: an Apple Developer account ($99 a year, https://developer.apple.com/programs/),
  an app record in App Store Connect, and an App Store Connect API key added to their Expo
  account (expo.dev, Credentials) so builds and submissions run without their password.
- **Google Play**: a Google Play Console account ($25 once, https://play.google.com/console),
  the app created there, and a Google service account key uploaded to their Expo account so
  EAS can submit. Google requires the very first upload to be done by hand in Play Console:
  give them the `.aab` link and the exact steps.
- Screenshots, a description, a privacy policy URL and an age rating are needed for both;
  offer to write the text and make the screenshots.

Then build (`eas build --platform ios|android --profile production --non-interactive`) and
submit (`eas submit ... --non-interactive --latest`). Builds take a while: start them, give the
build page link, and check back with `eas build:list --non-interactive --json --limit 1`
rather than waiting in a loop.

Whenever a step needs the person (a store account, a payment, a key only they can create),
stop and give them the exact link and steps, then continue when they say it's done.

## Updates

Small JavaScript changes can reach installed apps without a new store review:
`eas update --channel production --message "<what changed>" --non-interactive`. Native
changes (new native modules, permissions, `app.json` native settings) need a new build.
