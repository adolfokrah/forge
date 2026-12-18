/**
 * Which starter a new project begins with. Forge chooses from what the person
 * described; they are never asked about frameworks.
 */
export type Stack = 'astro' | 'tanstack-start' | 'tanstack-router' | 'expo' | 'electron'

// Public pages meant to be found: search engines, shared links, a menu, a shop.
// These win over app words, so "a landing page for my app" is still a website.
const WEBSITE =
  /\b(website|web site|site|landing|marketing|blog|portfolio|restaurant|caf[eé]|bakery|shop|store|storefront|e-?commerce|booking|bookings|appointment|menu|seo|docs?|documentation|news|magazine|wedding|photography|real estate|church|school|agency|services?|pricing|faq|business|public|homepage|home page)\b/i

// What a site does beyond showing pages: selling, booking, accounts, saved data. A website
// with any of these needs server code, so it gets TanStack Start rather than Astro.
const INTERACTIVE =
  /\b(shop|store|storefront|e-?commerce|cart|basket|checkout|orders?|ordering|payments?|booking|bookings|appointments?|reservations?|sign[- ]?(in|up)|signup|log[- ]?in|login|accounts?|members?|subscriptions?|saas|apps?|dashboard|database|forum|community|comments)\b/i

// Something people use rather than search for.
const APP =
  /\b(dashboard|admin|panel|tool|apps?|tracker|tracking|planner|internal|crm|inventory|expenses?|budget|habit|game|quiz|calculator|kanban|board|todo|to-do|notes?|members?|team|portal)\b/i

/**
 * Picks the starter: a plain website (pages to read, little interaction) gets Astro, which
 * builds fast static pages; a website that sells, books or signs people in gets TanStack
 * Start (real pages, SEO, server code); an app gets the client-side TanStack Router starter,
 * with Neon Functions for a backend when it needs one. Anything unclear starts as a website
 * that can grow (TanStack Start).
 */
export function stackForPrompt(prompt: string): Stack {
  if (WEBSITE.test(prompt)) return INTERACTIVE.test(prompt) ? 'tanstack-start' : 'astro'
  if (APP.test(prompt)) return 'tanstack-router'
  return 'tanstack-start'
}
