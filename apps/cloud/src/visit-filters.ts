// What the visit counter leaves out besides bots that say so: requests from cloud data
// centres (crawlers and scrapers posing as a browser) and robot files like /robots.txt.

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
