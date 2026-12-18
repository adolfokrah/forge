import type { ProjectKind } from '@shared/models'

// A design project grows into a website or a mobile app once the AI builds one in it.

/**
 * What a design project has become, from its package.json: a mobile app when it uses Expo,
 * a desktop app when it uses Electron, a website or web app otherwise; still a design
 * project without one.
 */
export function grownKind(packageJson: string | null): ProjectKind {
  if (!packageJson) return 'design'
  try {
    const pkg = JSON.parse(packageJson) as {
      dependencies?: Record<string, string>
      devDependencies?: Record<string, string>
    }
    const deps = { ...pkg.dependencies, ...pkg.devDependencies }
    return 'expo' in deps ? 'mobile' : 'electron' in deps ? 'desktop' : 'web'
  } catch {
    return 'design'
  }
}
