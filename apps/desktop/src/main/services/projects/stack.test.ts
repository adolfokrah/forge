import { describe, expect, it } from 'vitest'
import { stackForPrompt } from './stack'

describe('choosing a new project’s starter', () => {
  it.each([
    [
      'A landing page for my new app, with a hero, three features, pricing and a signup form.',
      'tanstack-start'
    ],
    [
      'An online store for my handmade candles, with a product grid, product pages and a cart.',
      'tanstack-start'
    ],
    [
      'A food ordering site for my restaurant, with a menu by category and an order basket.',
      'tanstack-start'
    ],
    ['A blog about coffee.', 'astro'],
    ['A portfolio for my photography.', 'astro'],
    ['A website for my church with service times and a map.', 'astro'],
    ['A restaurant website with our menu, opening hours and contact details.', 'astro'],
    ['A booking site for my salon.', 'tanstack-start'],
    ['A blog where readers sign in to leave comments.', 'tanstack-start'],
    [
      'A dashboard that shows sales, orders and visitors for this month with simple charts.',
      'tanstack-router'
    ],
    ['An internal tool for my team to track expenses.', 'tanstack-router'],
    ['A habit tracker.', 'tanstack-router'],
    ['A game where you guess the country.', 'tanstack-router'],
    ['A dashboard that saves my expenses in a database.', 'tanstack-router'],
    ['An app where people sign in and keep their notes.', 'tanstack-router'],
    ['A customer portal where people log in.', 'tanstack-router'],
    ['A tool to track my expenses.', 'tanstack-router'],
    ['A calculator.', 'tanstack-router'],
    ['Something for my bakery.', 'astro'],
    ['An app for my gym members.', 'tanstack-router'],
    ['A web app with a blog and a dashboard.', 'tanstack-start'],
    ['A dashboard for my team with sign-in.', 'tanstack-router'],
    ['A SaaS product with a marketing site and a pricing page.', 'tanstack-start'],
    ['A members area for my customers.', 'tanstack-router']
  ])('%s', (prompt, stack) => {
    expect(stackForPrompt(prompt)).toBe(stack)
  })

  it('starts unclear ideas as a website', () => {
    expect(stackForPrompt('Make something nice for me')).toBe('tanstack-start')
  })
})
