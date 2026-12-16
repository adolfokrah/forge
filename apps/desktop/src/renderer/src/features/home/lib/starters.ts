// Each starter fills the box with an example the person can edit before sending.

/** A first-run starter card: its icon, title, the line under it and the prompt it fills in. */
export interface StarterCard {
  icon: 'house' | 'app' | 'document' | 'cart' | 'rocket' | 'clip' | 'explainer' | 'sparkle'
  title: string
  detail: string
  prompt: string
}

/** Home's starter cards, shown before the first project. */
export const STARTER_CARDS: StarterCard[] = [
  {
    icon: 'house',
    title: 'A website for a business',
    detail: 'Menu, hours, contact, found on Google',
    prompt:
      'A website for my business, with what we offer, our opening hours and how to reach us, set up so people find it on Google.'
  },
  {
    icon: 'app',
    title: 'An app to track something',
    detail: 'Orders, bookings, stock, clients',
    prompt:
      'An app to keep track of my orders, with a list I can search, a form to add one and a status for each.'
  },
  {
    icon: 'document',
    title: 'A portfolio or blog',
    detail: 'Your work and writing, one place',
    prompt:
      'A portfolio and blog for my work and writing, with a gallery, a list of posts and an about page.'
  },
  {
    icon: 'cart',
    title: 'A small online shop',
    detail: 'Products, cart and payments',
    prompt:
      'A small online shop for my products, with product pages, a cart and a checkout that takes payments.'
  }
]

/** Recent projects listed on Home before "All projects". */
export const RECENT_SHOWN = 5
