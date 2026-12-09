import { useEffect, useState } from 'react'

// Stars on the Forge repo, from GitHub's public API. Each visitor's browser asks
// (GitHub allows 60 requests an hour per address) and keeps the answer for an hour.
// Hidden when GitHub doesn't answer, e.g. while the repo is private.

const REPO = 'adolfokrah/forge'
const KEY = 'forge-stars'
const HOUR = 60 * 60 * 1000

export function useGitHubStars(): number | null {
  const [stars, setStars] = useState<number | null>(null)
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(KEY) ?? 'null') as { n: number; at: number } | null
      if (saved && Date.now() - saved.at < HOUR) return setStars(saved.n)
    } catch {
      // storage blocked: just ask GitHub
    }
    let alive = true
    fetch(`https://api.github.com/repos/${REPO}`, { headers: { Accept: 'application/vnd.github+json' } })
      .then((r) => (r.ok ? (r.json() as Promise<{ stargazers_count?: number }>) : null))
      .then((d) => {
        if (!alive || typeof d?.stargazers_count !== 'number') return
        setStars(d.stargazers_count)
        try {
          sessionStorage.setItem(KEY, JSON.stringify({ n: d.stargazers_count, at: Date.now() }))
        } catch {
          // fine without the cache
        }
      })
      .catch(() => undefined)
    return () => {
      alive = false
    }
  }, [])
  return stars
}

/** 1234 → "1.2k" */
export const formatStars = (n: number): string =>
  n < 1000 ? String(n) : `${(n / 1000).toFixed(n < 10_000 ? 1 : 0).replace(/\.0$/, '')}k`
