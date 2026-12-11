import type { GitHubOwner, GitHubRepo } from '@shared/models'
import { api, getAccount } from './auth'

// What Forge can reach on GitHub: the repositories and owners the app is installed for.

/** A repository as GitHub's API returns it. */
export interface ApiRepo {
  full_name: string
  name: string
  owner: { login: string }
  private: boolean
  html_url: string
  description: string | null
  updated_at: string
  default_branch: string
}

const toRepo = (r: ApiRepo): GitHubRepo => ({
  fullName: r.full_name,
  name: r.name,
  owner: r.owner.login,
  private: r.private,
  url: r.html_url,
  description: r.description,
  updatedAt: r.updated_at
})

/** Repositories this person has allowed Forge Desktop to use. */
export async function listRepos(): Promise<GitHubRepo[]> {
  const inst = await api<{ installations: { id: number }[] }>('/user/installations?per_page=100')
  const lists = await Promise.all(
    inst.installations.map((i) =>
      api<{ repositories: ApiRepo[] }>(`/user/installations/${i.id}/repositories?per_page=100`)
    )
  )
  const seen = new Map<string, GitHubRepo>()
  for (const l of lists) for (const r of l.repositories) seen.set(r.full_name, toRepo(r))
  return [...seen.values()].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
}

/** The person, plus organizations where Forge Desktop is installed. */
export async function listOwners(): Promise<GitHubOwner[]> {
  const me = await getAccount()
  if (!me) throw new Error('Connect GitHub first.')
  const inst = await api<{ installations: { account: { login: string; type: string } }[] }>(
    '/user/installations?per_page=100'
  )
  const orgs = inst.installations
    .filter((i) => i.account.type === 'Organization')
    .map((i): GitHubOwner => ({ login: i.account.login, kind: 'org' }))
  return [{ login: me.login, kind: 'user' }, ...orgs]
}

/** Whether Forge Desktop is installed for at least one account. */
export async function isInstalled(): Promise<boolean> {
  const inst = await api<{ total_count: number }>('/user/installations?per_page=1')
  return inst.total_count > 0
}
