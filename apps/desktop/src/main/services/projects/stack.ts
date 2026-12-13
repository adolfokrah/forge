/**
 * Which starter a new project begins with. Forge chooses from what the person
 * described; they are never asked about frameworks.
 */
export type Stack = 'tanstack-start' | 'tanstack-router'

// Public pages meant to be found: search engines, shared links, a menu, a shop.
// These win over app words, so "a landing page for my app" is still a website.
const WEBSITE =
  /\b(website|web site|site|landing|marketing|blog|portfolio|restaurant|caf[eé]|bakery|shop|store|storefront|e-?commerce|booking|bookings|appointment|menu|seo|docs?|documentation|news|magazine|wedding|photography|real estate|church|school|agency|services?|pricing|faq|business|customers?|clients?|public|homepage|home page)\b/i

// Something people use rather than search for.
const APP =
  /\b(dashboard|admin|panel|tool|apps?|tracker|tracking|planner|internal|crm|inventory|expenses?|budget|habit|game|quiz|calculator|kanban|board|todo|to-do|notes?|members?|team|portal)\b/i

/**
 * Picks the starter: a website gets TanStack Start (real pages, SEO, server code);
 * an app gets the client-side TanStack Router starter. Anything unclear starts as a
 * website, because adding a server later is harder than not needing one.
 */
export function stackForPrompt(prompt: string): Stack {
  if (WEBSITE.test(prompt)) return 'tanstack-start'
  if (APP.test(prompt)) return 'tanstack-router'
  return 'tanstack-start'
}
