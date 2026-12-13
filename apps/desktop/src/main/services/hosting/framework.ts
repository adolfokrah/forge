/**
 * The frameworks Forge hosting can't run. Checked before a build, so the publish
 * dialog can say which framework is the problem instead of a generic build error.
 */
export function unsupportedFramework(
  deps: Record<string, string>,
  wrangler: Record<string, unknown> | null
): string | null {
  const has = (id: string): boolean => id in deps

  if (has('next') && (!has('@opennextjs/cloudflare') || !wrangler))
    return 'Forge hosting doesn’t support this Next.js site yet. Next.js needs OpenNext for Cloudflare and a wrangler config to publish on Forge.'
  if (has('nuxt') || has('nuxt3'))
    return 'Forge hosting doesn’t support Nuxt yet. Forge hosts static sites and Cloudflare Worker sites.'
  if (
    has('@sveltejs/kit') &&
    !has('@sveltejs/adapter-static') &&
    !has('@sveltejs/adapter-cloudflare')
  )
    return 'Forge hosting doesn’t support SvelteKit without the static or Cloudflare adapter.'
  if (
    (has('@remix-run/react') || has('@remix-run/node')) &&
    !has('@remix-run/cloudflare') &&
    !has('@remix-run/cloudflare-pages')
  )
    return 'Forge hosting doesn’t support Remix without the Cloudflare adapter.'
  if (has('@nestjs/core'))
    return 'Forge hosting doesn’t support NestJS server apps yet. Forge hosts static sites and Cloudflare Worker sites.'

  return null
}
