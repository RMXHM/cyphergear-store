/**
 * Product artwork.
 *
 * The catalogue API ships photo paths under `/images/products/<id>.jpg`, but
 * those assets are not part of the repository. Rather than showing an empty
 * grey box, every product falls back to an original vector illustration that
 * matches its hardware type. The illustrations follow the design-system
 * palette and are intentionally abstract: they show the *kind* of product a
 * card represents, never a specific unverified model, colour or specification.
 *
 * Real photography can be dropped in later: when a product exposes a working
 * `image` URL the photo is layered on top of the artwork.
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
