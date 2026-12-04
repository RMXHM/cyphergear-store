import { categoryGroups } from '../data/categories'
import { products } from '../data/products'

const priceFormatter = new Intl.NumberFormat('fr-FR', {
  maximumFractionDigits: 0,
})

export const sortOptions = [
  { id: 'featured', label: 'Featured' },
  { id: 'price-asc', label: 'Price: low to high' },
  { id: 'price-desc', label: 'Price: high to low' },
  { id: 'name-asc', label: 'Name: A to Z' },
  { id: 'name-desc', label: 'Name: Z to A' },
]

export function formatPrice(value) {
  return `${priceFormatter.format(Math.round(value))} MAD`
}

export function getGroupForProduct(product) {
  return (
    categoryGroups.find((group) => group.categories.includes(product.category)) ??
    null
  )
}

export function getGroupCounts(list = products) {
  return categoryGroups.map((group) => ({
    ...group,
    count: list.filter((product) =>
      group.categories.includes(product.category),
    ).length,
  }))
}

export function getBrands(list = products) {
  return [...new Set(list.map((product) => product.brand))].sort((a, b) =>
    a.localeCompare(b),
  )
}

export function getPriceCeiling(list = products, step = 500) {
  if (list.length === 0) return 0
  const highest = Math.max(...list.map((product) => product.price))
  return Math.ceil(highest / step) * step
}

export function getStockStatus(stock) {
  if (stock <= 0) {
    return { label: 'Out of stock', tone: 'out' }
  }

  if (stock <= 5) {
    return { label: `Low stock · ${stock} left`, tone: 'low' }
  }

  return { label: 'In stock', tone: 'in' }
}

export function filterProducts(
  list,
  { query = '', groups = [], brands = [], maxPrice = null, inStock = false } = {},
) {
  const term = query.trim().toLowerCase()

  return list.filter((product) => {
    if (groups.length > 0) {
      const group = getGroupForProduct(product)
      if (!group || !groups.includes(group.id)) return false
    }

    if (brands.length > 0 && !brands.includes(product.brand)) return false

    if (Number.isFinite(maxPrice) && product.price > maxPrice) return false

    if (inStock && product.stock <= 0) return false

    if (term) {
      const haystack = [
        product.name,
        product.brand,
        product.category,
        product.shortDescription,
        ...Object.values(product.specs ?? {}),
      ]
        .join(' ')
        .toLowerCase()

      if (!haystack.includes(term)) return false
    }

    return true
  })
}

export function sortProducts(list, sort = 'featured') {
  const indexed = list.map((product, index) => ({ product, index }))

  indexed.sort((a, b) => {
    switch (sort) {
      case 'price-asc':
        return a.product.price - b.product.price || a.index - b.index
      case 'price-desc':
        return b.product.price - a.product.price || a.index - b.index
      case 'name-asc':
        return a.product.name.localeCompare(b.product.name) || a.index - b.index
      case 'name-desc':
        return b.product.name.localeCompare(a.product.name) || a.index - b.index
      case 'featured':
      default:
        return (
          Number(Boolean(b.product.featured)) -
            Number(Boolean(a.product.featured)) || a.index - b.index
        )
    }
  })

  return indexed.map(({ product }) => product)
}
