// Turning what the page reported into text the AI can read.

/** What the page script reports: where we are, what can be clicked, and the page's text. */
export interface Look {
  path: string
  title: string
  scrollY: number
  pageHeight: number
  viewport: { width: number; height: number }
  items: {
    ref: number
    role: string
    name: string
    href: string | null
    value: string | null
    checked: boolean | null
    disabled: boolean
    where: 'above' | 'visible' | 'below'
  }[]
  text: string
}

/** The page as text: where we are, numbered things to click or type into, then its text. */
export function describe(look: Look): string {
  const lines = [
    `Page: ${look.path}  (${look.title || 'no title'})`,
    `Scrolled ${look.scrollY}px of ${look.pageHeight}px; window ${look.viewport.width}x${look.viewport.height}.`,
    '',
    'Things you can click or type into (use the number):'
  ]
  for (const i of look.items) {
    const bits = [`[${i.ref}] ${i.role}`, i.name ? `"${i.name}"` : '(no label)']
    if (i.href) bits.push(`-> ${i.href}`)
    if (i.value) bits.push(`value "${i.value}"`)
    if (i.checked !== null) bits.push(i.checked ? 'checked' : 'not checked')
    if (i.disabled) bits.push('disabled')
    if (i.where !== 'visible') bits.push(`(${i.where}, scroll to see)`)
    lines.push(bits.join(' '))
  }
  if (!look.items.length) lines.push('(nothing clickable)')
  lines.push('', 'Text on the page:', look.text || '(empty)')
  return lines.join('\n')
}
