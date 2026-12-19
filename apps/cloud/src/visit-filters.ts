// What the visit counter leaves out, so it counts people: bots and tools by their user agent,
// anything that isn't a browser loading a page, requests from cloud data centres (scrapers
// posing as a browser) and robot files like /robots.txt.

/**
 * User agents of bots, crawlers, link previews, monitors, headless browsers and HTTP
 * libraries. Many say "bot"; the rest are named. Never a word a real browser's agent has
 * (DuckDuckGo, YaBrowser, Baidu's app and Telegram's in-app browser are people).
 */
export const BOT_AGENT =
  /bot|crawl|spider|slurp|scrap|preview|monitor|uptime|pingdom|statuscake|headless|lighthouse|pagespeed|puppeteer|playwright|selenium|phantomjs|electron|curl|wget|python|httpx|aiohttp|axios|node-fetch|undici|got\/|okhttp|go-http|java\/|ruby|perl|php|libwww|apache-httpclient|postman|insomnia|facebookexternalhit|meta-externalagent|whatsapp|skype|embedly|vkshare|w3c_validator|feed|rss|chatgpt|gptbot|claude|anthropic|perplexity|cohere|bytespider|petalbot|ahrefs|semrush|mj12|dotbot|bingpreview|google-inspectiontool|google-read-aloud|mediapartners|adsbot|applebot|archive\.org|ia_archiver/i

/** A browser's own user agent: every current one starts with Mozilla/5.0 and names its engine. */
export const BROWSER_AGENT = /^Mozilla\/5\.0 .*(Chrome|Safari|Firefox|Gecko)\//


/**
 * Networks of cloud and hosting providers (Cloudflare's request.cf.asn). People don't browse
 * from these; scrapers that pretend to be Chrome do. Consumer VPN and privacy-relay networks
 * (Cloudflare WARP 13335, Akamai's iCloud Private Relay 20940 / 36183) are left out on
 * purpose: real people use them.
 */
export const DATA_CENTRE_ASNS: readonly number[] = [
  16509, 14618, 8987, // Amazon Web Services
  396982, 19527, 15169, // Google Cloud / Google
  8075, 8068, // Microsoft Azure
  31898, // Oracle Cloud
  14061, // DigitalOcean
  63949, // Linode (Akamai Connected Cloud)
  20473, // Vultr
  16276, // OVHcloud
  24940, // Hetzner
  12876, // Scaleway
  51167, // Contabo
  60781, 28753, // Leaseweb
  9009, // M247
  45102, 37963, // Alibaba Cloud
  132203, 45090, // Tencent Cloud
  32934 // Meta (link preview fetchers)
]

/**
 * Paths that are files for robots or browsers' own fetches, not pages someone reads: known
 * file types (robots.txt, sitemap.xml, icons, images, scripts, fonts, feeds…) and everything
 * under /.well-known/. Other dots stay pages (/users/jane.doe, /docs/v1.2).
 */
export const NOT_A_PAGE =
  /(^\/\.well-known\/)|(\.(txt|xml|json|webmanifest|rss|atom|ico|png|jpe?g|gif|svg|webp|avif|bmp|css|m?js|map|woff2?|ttf|otf|eot|pdf|zip|gz|mp4|webm|mov|mp3|wav|ogg|csv)$)/i
