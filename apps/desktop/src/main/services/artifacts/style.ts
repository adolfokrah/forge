import { readProjectFile, writeProjectFile } from '../files/safe-write'
import {
  COLOUR,
  GOOGLE_FONTS,
  VAR_NAME,
  rootBlock,
  varsOf,
  type StyleChange,
  type StyleVar
} from './style-css'
import { STYLE_BASE, STYLE_FILE } from './paths'

// The site's style, edited directly, and its changes that aren't on the site yet.

/** The variables at the top of style.css (colours, fonts, sizes), in file order. */
export async function styleVars(dir: string): Promise<StyleVar[]> {
  const css = await readProjectFile(dir, STYLE_FILE)
  const block = css ? rootBlock(css) : null
  if (!css || !block) return []
  const body = css.slice(block.start, block.end)
  const out: StyleVar[] = []
  const re = /(--[a-z0-9-]+)\s*:\s*([^;]+);[ \t]*(?:\/\*\s*(.*?)\s*\*\/)?/gi
  for (let m; (m = re.exec(body));) {
    const value = m[2].trim()
    out.push({
      name: m[1],
      value,
      note: m[3] ?? '',
      kind: COLOUR.test(value) ? 'colour' : /font|mono|family/i.test(m[1]) ? 'font' : 'size'
    })
  }
  return out
}

/** Sets one variable in style.css: every frame that uses it changes with it. */
export async function setStyleVar(dir: string, name: string, value: string): Promise<void> {
  if (!VAR_NAME.test(name)) throw new Error('That is not a style variable.')
  const v = value.trim()
  if (!v || v.length > 200 || /[;{}<>]/.test(v))
    throw new Error('That value can’t go in the style.')
  const css = await readProjectFile(dir, STYLE_FILE)
  const block = css ? rootBlock(css) : null
  if (!css || !block) throw new Error('There is no site style yet.')
  const body = css.slice(block.start, block.end)
  const re = new RegExp(`(${name.replace(/-/g, '\\-')}\\s*:\\s*)[^;]+;`)
  if (!re.test(body)) throw new Error('That variable isn’t in the site style.')
  const next = body.replace(re, (_, head: string) => `${head}${v};`)
  let out = css.slice(0, block.start) + next + css.slice(block.end)
  // A Google font picked for a font variable: make sure it's loaded.
  const family = /^["']?([A-Za-z0-9 ]{2,40})["']?/.exec(v)?.[1]
  if (/font|mono|family/i.test(name) && family && GOOGLE_FONTS.includes(family)) {
    const param = family.replace(/ /g, '+')
    if (!out.includes(`family=${param}`))
      out = `@import url("https://fonts.googleapis.com/css2?family=${param}:wght@300;400;500;600;700&display=swap");\n${out}`
  }
  await writeProjectFile(dir, STYLE_FILE, out)
}

/**
 * What changed in the site's style since it was last on the site. The first time a style
 * is seen, it's taken as the site's look as it is (nothing to apply).
 */
export async function styleChanges(dir: string): Promise<StyleChange[]> {
  const now = await readProjectFile(dir, STYLE_FILE)
  if (now === null) return []
  const base = await readProjectFile(dir, STYLE_BASE)
  if (base === null) {
    await writeProjectFile(dir, STYLE_BASE, now)
    return []
  }
  const before = varsOf(base)
  const out: StyleChange[] = []
  for (const [name, after] of varsOf(now))
    if (before.get(name) !== after) out.push({ name, before: before.get(name) ?? '', after })
  return out
}

/** The style changes are on the site now: they become the new starting point. */
export async function styleApplied(dir: string): Promise<void> {
  const now = await readProjectFile(dir, STYLE_FILE)
  if (now !== null) await writeProjectFile(dir, STYLE_BASE, now)
}
