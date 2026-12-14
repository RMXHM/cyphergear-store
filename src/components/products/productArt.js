/**
 * Product artwork.
 *
 * Every product has a licensed photograph in `public/images/products/` when a
 * suitable one exists, and always has an original vector illustration that
 * matches its hardware type. The illustration is rendered underneath the photo
 * and stays visible if the photo is missing or fails to load, so a card is
 * never an empty grey box.
 *
 * Cards and galleries layer the photo over the artwork; products without a
 * photo simply keep the illustration. The illustrations follow the
 * design-system palette and are intentionally abstract: they show the *kind*
 * of product a card represents, never a specific unverified model, colour or
 * specification.
 */

const BY_CATEGORY = {
  Monitors: 'monitor',
  Audio: 'headset',
  'Graphics cards': 'gpu',
  Cases: 'case',
  Keyboards: 'keyboard',
  Processors: 'cpu',
  Storage: 'storage',
  Desks: 'desk',
  Chairs: 'chair',
  'Power supplies': 'psu',
  Memory: 'memory',
  Cooling: 'cooler',
  Motherboards: 'motherboard',
  Mice: 'mouse',
  Streaming: 'mic',
}

const BY_ID = {
  'streamcast-usb-mic': 'mic',
  'visioncam-4k-webcam': 'webcam',
  'halo-key-light': 'light',
}

const BY_GROUP = {
  'pc-components': 'motherboard',
  'gaming-peripherals': 'keyboard',
  monitors: 'monitor',
  audio: 'headset',
  'chairs-desks': 'desk',
  'streaming-creator': 'mic',
}

export function artKeyFor(product) {
  if (!product) return 'motherboard'
  return (
    BY_ID[product.id] ??
    BY_CATEGORY[product.category] ??
    BY_GROUP[product.group?.id] ??
    'motherboard'
  )
}

export function productArt(product) {
  return `/images/products/art/${artKeyFor(product)}.svg`
}

export default productArt
