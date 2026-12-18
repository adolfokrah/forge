import type { HostingStatus, SiteDomain, SiteDomains } from '@shared/models'

// What the AI reads back from the hosting tools: plain sentences it can pass on.

/** Where the site stands: live or not, its address, unpublished changes and its domains. */
export function statusText(status: HostingStatus, domains: SiteDomains | null): string {
  if (!status.site)
    return `Not published yet. Call site_publish to publish it (suggested name "${status.suggested}", so ${status.suggested}.forge-app.site).`
  const lines = [`Live at ${status.site.url} (published ${status.site.publishedAt}).`]
  if (status.site.problem) lines.push(`Last publish answered with an error: ${status.site.problem}`)
  lines.push(
    status.hasChanges
      ? 'The project changed since then: call site_publish to update it.'
      : 'No changes since it was published.'
  )
  if (domains?.domains.length)
    lines.push(`Domains: ${domains.domains.map((d) => `${d.hostname} (${d.state})`).join(', ')}.`)
  return lines.join(' ')
}

/** A domain's state, and the DNS records the person adds at their domain provider. */
export function domainText(domain: SiteDomain): string {
  if (domain.state === 'live') return `${domain.hostname} is live and serves the site over https.`
  if (domain.state === 'failed') return `${domain.hostname} failed: ${domain.message}`
  const records = domain.records?.length ? domain.records : [domain.record]
  const steps = records.map((r) => `- ${r.type} record: name \`${r.name}\`, value \`${r.value}\``)
  return [
    `${domain.hostname}: ${domain.message}`,
    'The person adds these at their domain provider (where they bought the domain):',
    ...steps,
    domain.apex
      ? 'It is a root domain: their provider must allow a CNAME (or ALIAS/flattening) at the root; www.<domain> is easier.'
      : '',
    'DNS can take a few minutes to a few hours. Check again later with domain_check.'
  ]
    .filter(Boolean)
    .join('\n')
}
