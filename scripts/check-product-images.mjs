#!/usr/bin/env node
/**
 * Read-only asset audit for the storefront.
 *
 * For every catalogue product it reports whether a photograph exists, its
 * dimensions and weight, whether that file has a credit entry, and whether the
 * SVG fallback illustration is present. Exits non-zero if a referenced file is
 * missing, a photo is uncredited, or an asset is not a 1:1 square.
 *
 * Usage: npm run check:images
 */
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { seedCategories, seedGroups, seedProducts } from '../src/data/catalog.js'
import { productPhotoCreditBySlug } from '../src/data/imageCredits.js'
import { artKeyFor } from '../src/components/products/productArt.js'

const ROOT = new URL('..', import.meta.url).pathname
const PHOTO_DIR = join(ROOT, 'public/images/products')
const ART_DIR = join(PHOTO_DIR, 'art')

function jpegSize(buffer) {
  if (buffer[0] !== 0xff || buffer[1] !== 0xd8) return null
  let offset = 2
  while (offset < buffer.length - 9) {
    if (buffer[offset] !== 0xff) return null
    const marker = buffer[offset + 1]
    const length = buffer.readUInt16BE(offset + 2)
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      return { height: buffer.readUInt16BE(offset + 5), width: buffer.readUInt16BE(offset + 7) }
    }
    offset += 2 + length
  }
  return null
}

const categoryById = Object.fromEntries(seedCategories.map((c) => [c.id, c]))
const groupById = Object.fromEntries(seedGroups.map((g) => [g.id, g]))
const photos = new Set(readdirSync(PHOTO_DIR).filter((f) => f.endsWith('.jpg')))
const art = new Set(readdirSync(ART_DIR).filter((f) => f.endsWith('.svg')))

const problems = []
const rows = []

for (const product of seedProducts) {
  const file = `${product.slug}.jpg`
  const category = categoryById[product.categoryId]
  const artFile = `${artKeyFor({
    id: product.slug,
    category: category?.name,
    group: category ? { id: groupById[category.groupId]?.slug } : undefined,
  })}.svg`

  if (!art.has(artFile)) problems.push(`missing SVG fallback ${artFile} for ${product.slug}`)

  if (!photos.has(file)) {
    rows.push({ product: product.name, category: category?.name ?? '—', status: 'SVG fallback', detail: artFile })
    continue
  }

  const path = join(PHOTO_DIR, file)
  const buffer = readFileSync(path)
  const size = jpegSize(buffer)
  const kb = Math.round(statSync(path).size / 1024)
  const credit = productPhotoCreditBySlug[product.slug]

  if (!size) problems.push(`${file} is not a readable JPEG`)
  else if (size.width !== size.height) problems.push(`${file} is ${size.width}x${size.height}, expected a square`)
  if (!credit) problems.push(`${file} has no entry in src/data/imageCredits.js`)
  if (credit && credit.file !== file) problems.push(`${file} credit points at ${credit.file}`)

  rows.push({
    product: product.name,
    category: category?.name ?? '—',
    status: 'photo',
    detail: `${size ? `${size.width}x${size.height}` : '?'} · ${kb} KB · ${credit?.licence ?? 'UNCREDITED'}`,
  })
}

const width = Math.max(...rows.map((r) => r.product.length))
for (const row of rows) {
  console.log(`${row.product.padEnd(width)}  ${row.status.padEnd(11)}  ${row.detail}`)
}

const photoCount = rows.filter((r) => r.status === 'photo').length
console.log(`\n${photoCount} photographs · ${rows.length - photoCount} SVG fallbacks · ${seedProducts.length} products`)

for (const file of photos) {
  if (!seedProducts.some((p) => `${p.slug}.jpg` === file)) {
    console.log(`note: ${file} is not referenced by the catalogue`)
  }
}

if (problems.length) {
  console.error('\nPROBLEMS')
  for (const problem of problems) console.error(`- ${problem}`)
  process.exit(1)
}
console.log('All product assets verified.')
