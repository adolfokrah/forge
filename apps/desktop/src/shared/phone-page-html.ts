// The phone page's HTML: the QR code that opens the app in Expo Go, and how. Pure, so
// Forge's welcome tour shows the very same page.

/** The steps under the QR code. */
export const OPEN_ON_PHONE_STEPS = [
  'Install Expo Go from the App Store or Google Play.',
  'Scan the code with your camera (iPhone) or in Expo Go (Android).',
  'It updates by itself as the AI works.'
]

const escape = (s: string): string => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

/** The page; without a QR code it says why and checks again every few seconds. */
export function phonePageHtml(p: {
  qr: string | null
  url: string | null
  error: string | null
}): string {
  const code = p.qr
    ? `<img src="${escape(p.qr)}" alt="QR code for ${escape(p.url ?? '')}">`
    : `<p class="why">${escape(p.error ?? 'Your app is starting…')}</p>`
  const steps = OPEN_ON_PHONE_STEPS.map(
    (s, i) => `<li><span>${i + 1}</span>${escape(s)}</li>`
  ).join('')
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${p.qr ? '' : '<meta http-equiv="refresh" content="3">'}
<title>Open on your phone</title>
<style>
  :root { color-scheme: dark; }
  * { box-sizing: border-box; }
  body { margin: 0; min-height: 100vh; display: grid; place-items: center; padding: 24px;
    background: #070708; color: #f4f4f5; font: 14px/1.45 "Google Sans", system-ui, sans-serif; }
  .card { width: 340px; max-width: 100%; display: flex; flex-direction: column; align-items: center;
    gap: 18px; padding: 32px 26px 26px; border: 1px solid #26262b; border-radius: 24px;
    background: #111114; text-align: center; }
  .ready { display: inline-flex; align-items: center; gap: 6px; padding: 3px 10px; border-radius: 999px;
    background: #1c1c21; color: #a1a1aa; font-size: 12px; }
  .ready i { width: 6px; height: 6px; border-radius: 50%; background: ${p.qr ? '#22c55e' : '#eab308'}; }
  h1 { margin: 0; font-size: 20px; font-weight: 500; letter-spacing: -0.01em; }
  .code { width: 196px; height: 196px; display: grid; place-items: center; padding: 12px;
    border-radius: 16px; background: #fff; }
  .code img { width: 100%; height: 100%; }
  .why { margin: 0; color: #444; font-size: 12.5px; }
  ol { margin: 0; padding: 0; list-style: none; width: 100%; display: flex; flex-direction: column;
    gap: 11px; text-align: left; color: #a1a1aa; font-size: 13px; }
  li { display: flex; gap: 10px; }
  li span { flex: none; width: 20px; height: 20px; display: grid; place-items: center; border-radius: 50%;
    background: #1c1c21; color: #f4f4f5; font-size: 11.5px; }
  small { color: #71717a; font-size: 12px; }
</style>
</head>
<body>
<main class="card">
  <span class="ready"><i></i>${p.qr ? 'Your app is ready' : 'Getting your app ready'}</span>
  <h1>Scan to open it on your phone</h1>
  <div class="code">${code}</div>
  <ol>${steps}</ol>
  <small>Keep your phone on the same Wi-Fi as this computer.</small>
</main>
</body>
</html>
`
}
