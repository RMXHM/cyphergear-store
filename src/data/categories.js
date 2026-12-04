/**
 * Broad shopping groups shown on the Home page and used by Explore filters.
 * Each group maps to one or more product categories from products.js.
 */
export const categoryGroups = [
  {
    id: 'pc-components',
    name: 'PC Components',
    blurb: 'Graphics cards, cases, power and memory.',
    categories: ['Graphics cards', 'Power supplies', 'Cases', 'Memory'],
  },
  {
    id: 'gaming-peripherals',
    name: 'Gaming Peripherals',
    blurb: 'Keyboards and mice built for fast, precise play.',
    categories: ['Keyboards', 'Mice'],
  },
  {
    id: 'monitors',
    name: 'Monitors',
    blurb: 'High-refresh and high-resolution panels.',
    categories: ['Monitors'],
  },
  {
    id: 'audio',
    name: 'Audio',
    blurb: 'Headsets tuned for play, calls and broadcast.',
    categories: ['Audio'],
  },
  {
    id: 'chairs-desks',
    name: 'Chairs & Desks',
    blurb: 'Ergonomic seating and workspaces that last.',
    categories: ['Chairs', 'Desks'],
  },
  {
    id: 'streaming-creator',
    name: 'Streaming & Creator Gear',
    blurb: 'Cameras, microphones and lighting for your channel.',
    categories: ['Streaming'],
  },
]

export const getCategoryGroupById = (id) =>
  categoryGroups.find((group) => group.id === id) ?? null
