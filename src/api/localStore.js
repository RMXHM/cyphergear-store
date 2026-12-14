/**
 * Local, browser-persisted data layer for the frontend-only CYPHERGEAR store.
 *
 * Everything the Spring Boot backend used to provide (catalogue queries,
 * Forge Lab parts, accounts, orders and admin CRUD) is reproduced here on top
 * of localStorage. This is a university project demo: credentials and orders
 * never leave the browser.
 */
import {
  seedBrands,
  seedCategories,
  seedGroups,
  seedProducts,
} from '../data/catalog'

const STORE_KEY = 'cyphergear.store.v1'
const SESSION_KEY = 'cyphergear.session.v1'

export const FREE_DELIVERY_THRESHOLD = 1500
export const DELIVERY_FEE = 49

export const ORDER_STATUSES = [
  'PLACED',
  'CONFIRMED',
  'PREPARING',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
]

const TRANSITIONS = {
  PLACED: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['PREPARING', 'CANCELLED'],
  PREPARING: ['SHIPPED', 'CANCELLED'],
  SHIPPED: ['DELIVERED'],
  DELIVERED: [],
  CANCELLED: [],
}

const BUILDER_CATEGORIES = [
  { id: 'cpu', label: 'Processor', required: true },
  { id: 'motherboard', label: 'Motherboard', required: true },
  { id: 'gpu', label: 'Graphics card', required: false },
  { id: 'ram', label: 'Memory', required: true },
  { id: 'storage', label: 'Storage', required: false },
  { id: 'psu', label: 'Power supply', required: true },
  { id: 'case', label: 'Case', required: true },
  { id: 'cooler', label: 'CPU cooler', required: false },
]

export class LocalApiError extends Error {
  constructor(message, status = 400, code = 'BAD_REQUEST', fieldErrors = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.fieldErrors = fieldErrors ?? {}
  }
}

function nowIso() {
  return new Date().toISOString()
}

function seedState() {
  const stamp = nowIso()
  return {
    groups: seedGroups.map((group) => ({ ...group })),
    categories: seedCategories.map((category) => ({ ...category })),
    brands: seedBrands.map((brand) => ({ ...brand })),
    products: seedProducts.map((product, index) => ({
      ...product,
      id: index + 1,
      createdAt: stamp,
      updatedAt: stamp,
    })),
    orders: [],
    users: [
      {
        id: 1,
        name: 'Store Admin',
        email: 'admin@cyphergear.ma',
        phone: '0600000001',
        role: 'ADMIN',
        password: 'Admin#Cypher2026',
      },
      {
        id: 2,
        name: 'Demo Customer',
        email: 'demo@cyphergear.ma',
        phone: '0600000002',
        role: 'CUSTOMER',
        password: 'Demo#Cypher2026',
      },
    ],
  }
}

let stateCache = null

function loadState() {
  if (stateCache) return stateCache

  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(STORE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw)
        if (parsed && Array.isArray(parsed.products) && parsed.products.length > 0) {
          stateCache = parsed
          return stateCache
        }
      }
    } catch {
      // Corrupt or unavailable storage: fall back to the seeded catalogue.
    }
  }

  stateCache = seedState()
  saveState()
  return stateCache
}

function saveState() {
  if (typeof window === 'undefined' || !stateCache) return
  try {
    window.localStorage.setItem(STORE_KEY, JSON.stringify(stateCache))
  } catch {
    // Storage full or unavailable (private mode); changes stay in memory.
  }
}

export function resetLocalStore() {
  stateCache = seedState()
  saveState()
  return stateCache
}

function slugify(value) {
  return String(value ?? '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function nextId(list) {
  return list.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1
}

function round2(value) {
  return Math.round(Number(value) * 100) / 100
}

// ---------------------------------------------------------------------------
// Catalogue projections (mirror the former API DTOs)
// ---------------------------------------------------------------------------

function sortByName(list) {
  return [...list].sort((a, b) => a.name.localeCompare(b.name))
}

function availableProducts(state) {
  return state.products
    .filter((product) => product.available !== false)
    .sort(
      (a, b) =>
        Number(Boolean(b.featured)) - Number(Boolean(a.featured)) ||
        a.name.localeCompare(b.name),
    )
}

function groupDto(state, group, products) {
  const categories = state.categories.filter((cat) => cat.groupId === group.id)
  const count = products.filter((product) => {
    const category = state.categories.find((cat) => cat.id === product.categoryId)
    return category?.groupId === group.id
  }).length
  return {
    id: group.slug,
    name: group.name,
    blurb: group.blurb,
    categories: categories.map((cat) => cat.name),
    count,
  }
}

function groupsFor(state, products) {
  return [...state.groups]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((group) => groupDto(state, group, products))
}

function productSummary(state, product, products = availableProducts(state)) {
  const brand = state.brands.find((item) => item.id === product.brandId)
  const category = state.categories.find((item) => item.id === product.categoryId)
  const group = state.groups.find((item) => item.id === category?.groupId)
  return {
    id: product.slug,
    name: product.name,
    brand: brand?.name ?? '',
    brandSlug: brand?.slug ?? '',
    category: category?.name ?? '',
    categorySlug: category?.slug ?? '',
    group: group ? groupDto(state, group, products) : null,
    price: product.price,
    oldPrice: product.oldPrice ?? null,
    stock: product.stock,
    available: product.available !== false,
    featured: Boolean(product.featured),
    badge: product.badge ?? null,
    rating: product.rating ?? null,
    reviews: product.reviews ?? 0,
    image: product.image,
    shortDescription: product.shortDescription,
    builderCategory: product.builderCategory ?? null,
    compat: product.compat ?? {},
    specs: product.specs ?? {},
  }
}

function productDetail(state, product) {
  const all = availableProducts(state)
  const category = state.categories.find((item) => item.id === product.categoryId)
  const related = all
    .filter((item) => item.id !== product.id)
    .map((item) => {
      const itemCategory = state.categories.find((cat) => cat.id === item.categoryId)
      let rank = 2
      if (itemCategory?.id === category?.id) rank = 0
      else if (itemCategory?.groupId === category?.groupId) rank = 1
      return { item, rank }
    })
    .sort(
      (a, b) =>
        a.rank - b.rank ||
        Number(Boolean(b.item.featured)) - Number(Boolean(a.item.featured)),
    )
    .slice(0, 4)
    .map(({ item }) => productSummary(state, item, all))

  return {
    ...productSummary(state, product, all),
    description: product.description ?? product.shortDescription,
    specs: product.specs ?? {},
    related,
  }
}

function priceCeiling(products, step = 500) {
  if (products.length === 0) return 0
  const highest = Math.max(...products.map((product) => Number(product.price) || 0))
  return Math.ceil(highest / step) * step
}

function haystack(state, product) {
  const brand = state.brands.find((item) => item.id === product.brandId)
  const category = state.categories.find((item) => item.id === product.categoryId)
  return [
    product.name,
    brand?.name,
    brand?.slug,
    category?.name,
    category?.slug,
    product.shortDescription,
    ...Object.values(product.specs ?? {}),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
}

function compareProducts(sort) {
  switch (sort) {
    case 'price-asc':
      return (a, b) => a.price - b.price
    case 'price-desc':
      return (a, b) => b.price - a.price
    case 'name-asc':
      return (a, b) => a.name.localeCompare(b.name)
    case 'name-desc':
      return (a, b) => b.name.localeCompare(a.name)
    default:
      return (a, b) =>
        Number(Boolean(b.featured)) - Number(Boolean(a.featured)) ||
        a.name.localeCompare(b.name)
  }
}

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

function publicUser(user) {
  if (!user) return null
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone ?? null,
    role: user.role,
  }
}

function currentUserId() {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(SESSION_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return parsed?.userId ?? null
  } catch {
    return null
  }
}

function saveSession(userId) {
  if (typeof window === 'undefined') return
  try {
    if (userId == null) window.localStorage.removeItem(SESSION_KEY)
    else window.localStorage.setItem(SESSION_KEY, JSON.stringify({ userId }))
  } catch {
    // Ignore storage failures.
  }
}

function currentUser(state) {
  const id = currentUserId()
  if (id == null) return null
  return state.users.find((user) => user.id === id) ?? null
}

// ---------------------------------------------------------------------------
// Orders
// ---------------------------------------------------------------------------

function orderResponse(state, order) {
  const items = order.items.map((item) => {
    const product = state.products.find((entry) => entry.id === item.productRefId)
    return {
      id: item.id,
      type: item.type,
      productId: item.productId,
      productName: item.productName,
      unitPrice: item.unitPrice,
      quantity: item.quantity,
      lineTotal: item.lineTotal,
      details: item.details ?? {},
      image: product?.image ?? item.details?.image ?? null,
    }
  })
  return {
    id: order.id,
    reference: order.reference,
    status: order.status,
    paymentMethod: order.paymentMethod,
    customer: { ...order.customer },
    subtotal: order.subtotal,
    deliveryFee: order.deliveryFee,
    total: order.total,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
    items,
    userId: order.userId ?? null,
  }
}

function makeReference(state) {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let reference
  do {
    let suffix = ''
    for (let i = 0; i < 5; i += 1) {
      suffix += alphabet[Math.floor(Math.random() * alphabet.length)]
    }
    const date = new Date().toISOString().slice(0, 10).replace(/-/g, '')
    reference = `CG-${date}-${suffix}`
  } while (state.orders.some((order) => order.reference === reference))
  return reference
}

function validateOrderPayload(payload) {
  const fieldErrors = {}
  const customer = payload?.customer ?? {}

  if (!customer.name || String(customer.name).trim().length < 3) {
    fieldErrors['customer.name'] = 'Enter your full name (at least 3 characters).'
  }
  const phone = String(customer.phone ?? '').replace(/[\s.-]/g, '')
  if (!/^(?:\+212|0)[5-7]\d{8}$/.test(phone)) {
    fieldErrors['customer.phone'] =
      'Enter a Moroccan number, for example 0612345678 or +212612345678.'
  }
  if (!customer.city || String(customer.city).trim().length < 2) {
    fieldErrors['customer.city'] = 'Enter your city.'
  }
  if (!customer.address || String(customer.address).trim().length < 10) {
    fieldErrors['customer.address'] = 'Enter a full delivery address (street, building, area).'
  }
  if (!Array.isArray(payload?.items) || payload.items.length === 0) {
    fieldErrors.items = 'Your cart is empty.'
  }
  return fieldErrors
}

function restockOrder(state, order) {
  order.items.forEach((item) => {
    if (item.type === 'PRODUCT') {
      const product = state.products.find((entry) => entry.id === item.productRefId)
      if (product) product.stock += item.quantity
    } else if (item.type === 'BUILD') {
      ;(item.details?.parts ?? []).forEach((part) => {
        const product = state.products.find((entry) => entry.slug === part.productId)
        if (product) product.stock += Number(part.quantity) || 1
      })
    }
  })
}

function adminProductResponse(state, product) {
  const brand = state.brands.find((item) => item.id === product.brandId)
  const category = state.categories.find((item) => item.id === product.categoryId)
  const group = state.groups.find((item) => item.id === category?.groupId)
  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    brandId: product.brandId,
    brandName: brand?.name ?? '',
    categoryId: product.categoryId,
    categoryName: category?.name ?? '',
    groupId: group?.slug ?? '',
    groupName: group?.name ?? '',
    price: product.price,
    oldPrice: product.oldPrice ?? null,
    stock: product.stock,
    rating: product.rating ?? null,
    reviews: product.reviews ?? 0,
    badge: product.badge ?? null,
    featured: Boolean(product.featured),
    available: product.available !== false,
    image: product.image,
    shortDescription: product.shortDescription,
    description: product.description,
    builderCategory: product.builderCategory ?? null,
    specs: product.specs ?? {},
    compat: product.compat ?? {},
    createdAt: product.createdAt,
    updatedAt: product.updatedAt,
  }
}

// ---------------------------------------------------------------------------
// Public API (all async, mirroring the old HTTP endpoints)
// ---------------------------------------------------------------------------

function delay(result) {
  return Promise.resolve(result)
}

function fail(message, status, code, fieldErrors) {
  return Promise.reject(new LocalApiError(message, status, code, fieldErrors))
}

export const localApi = {
  health() {
    return delay({ status: 'ok', storage: 'local' })
  },

  home() {
    const state = loadState()
    const products = availableProducts(state)
    const summaries = products.map((product) => productSummary(state, product, products))
    const featured = summaries.filter((product) => product.featured).slice(0, 4)
    const spotlight =
      summaries.find((product) => product.id === 'forge-rtx-4070-super') ??
      (featured.length > 0 ? featured[0] : null)
    return delay({
      featured,
      spotlight,
      groups: groupsFor(state, products),
      products: summaries,
      productCount: summaries.length,
    })
  },

  catalog() {
    const state = loadState()
    const products = availableProducts(state)
    return delay({
      groups: groupsFor(state, products),
      categories: state.categories
        .slice()
        .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name))
        .map((category) => {
          const group = state.groups.find((item) => item.id === category.groupId)
          return {
            id: category.slug,
            name: category.name,
            groupId: group?.slug ?? '',
            groupName: group?.name ?? '',
          }
        }),
      brands: sortByName(state.brands).map((brand) => ({
        id: brand.slug,
        name: brand.name,
      })),
      priceCeiling: priceCeiling(products),
    })
  },

  products(params = {}) {
    const state = loadState()
    const products = availableProducts(state)
    const {
      q,
      group,
      category,
      brand,
      minPrice,
      maxPrice,
      inStock,
      featured,
      builderCategory,
      sort,
    } = params

    let list = products.slice()

    if (q != null && String(q).trim() !== '') {
      const term = String(q).trim().toLowerCase()
      list = list.filter((product) => haystack(state, product).includes(term))
    }
    if (group) {
      list = list.filter((product) => {
        const cat = state.categories.find((item) => item.id === product.categoryId)
        const parent = state.groups.find((item) => item.id === cat?.groupId)
        return parent?.slug === group
      })
    }
    if (category) {
      list = list.filter((product) => {
        const cat = state.categories.find((item) => item.id === product.categoryId)
        return cat?.slug === category
      })
    }
    if (brand) {
      list = list.filter((product) => {
        const brandRecord = state.brands.find((item) => item.id === product.brandId)
        return brandRecord?.slug === brand || brandRecord?.name === brand
      })
    }
    if (minPrice != null && Number.isFinite(Number(minPrice))) {
      list = list.filter((product) => product.price >= Number(minPrice))
    }
    if (maxPrice != null && Number.isFinite(Number(maxPrice))) {
      list = list.filter((product) => product.price <= Number(maxPrice))
    }
    if (inStock === true || inStock === 'true') {
      list = list.filter((product) => product.stock > 0)
    }
    if (featured != null && featured !== '') {
      const wanted = featured === true || featured === 'true'
      list = list.filter((product) => Boolean(product.featured) === wanted)
    }
    if (builderCategory) {
      list = list.filter(
        (product) =>
          String(product.builderCategory ?? '').toLowerCase() ===
          String(builderCategory).toLowerCase(),
      )
    }

    list.sort(compareProducts(sort))
    return delay(list.map((product) => productSummary(state, product, products)))
  },

  product(id) {
    const state = loadState()
    const product = state.products.find(
      (item) => item.slug === id && item.available !== false,
    )
    if (!product) {
      return fail('That product does not exist.', 404, 'NOT_FOUND')
    }
    return delay(productDetail(state, product))
  },

  forgeLab() {
    const state = loadState()
    const parts = state.products
      .filter((product) => product.builderCategory && product.available !== false)
      .sort(
        (a, b) =>
          String(a.builderCategory).localeCompare(String(b.builderCategory)) ||
          a.price - b.price,
      )
      .map((product) => {
        const brand = state.brands.find((item) => item.id === product.brandId)
        return {
          id: product.slug,
          name: product.name,
          brand: brand?.name ?? '',
          price: product.price,
          stock: product.stock,
          available: product.available !== false,
          image: product.image,
          builderCategory: product.builderCategory,
          specs: product.specs ?? {},
          compat: product.compat ?? {},
        }
      })
    return delay({ categories: BUILDER_CATEGORIES, parts })
  },

  me() {
    const state = loadState()
    return delay({ user: publicUser(currentUser(state)) })
  },

  login({ email, password }) {
    const state = loadState()
    const normalized = String(email ?? '').trim().toLowerCase()
    const fieldErrors = {}
    if (!normalized) fieldErrors.email = 'Enter your email address.'
    if (!password) fieldErrors.password = 'Enter your password.'
    if (Object.keys(fieldErrors).length > 0) {
      return fail('Check the highlighted fields.', 400, 'VALIDATION_ERROR', fieldErrors)
    }
    const user = state.users.find(
      (item) => item.email.toLowerCase() === normalized,
    )
    if (!user || user.password !== password) {
      return fail('Incorrect email or password.', 401, 'INVALID_CREDENTIALS')
    }
    saveSession(user.id)
    return delay(publicUser(user))
  },

  register({ name, email, phone, password }) {
    const state = loadState()
    const fieldErrors = {}
    const cleanName = String(name ?? '').trim()
    const normalized = String(email ?? '').trim().toLowerCase()
    if (cleanName.length < 2) fieldErrors.name = 'Your name must be 2 to 80 characters.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
      fieldErrors.email = 'Enter a valid email address.'
    }
    if (!password || String(password).length < 8) {
      fieldErrors.password = 'Your password must be 8 to 72 characters.'
    }
    if (String(phone ?? '').length > 30) {
      fieldErrors.phone = 'Your phone number is too long.'
    }
    if (Object.keys(fieldErrors).length > 0) {
      return fail('Check the highlighted fields.', 400, 'VALIDATION_ERROR', fieldErrors)
    }
    if (state.users.some((item) => item.email.toLowerCase() === normalized)) {
      return fail(
        'An account already exists for that email address.',
        409,
        'EMAIL_IN_USE',
      )
    }
    const user = {
      id: nextId(state.users),
      name: cleanName,
      email: normalized,
      phone: phone ? String(phone).trim() : null,
      role: 'CUSTOMER',
      password: String(password),
    }
    state.users.push(user)
    saveState()
    saveSession(user.id)
    return delay(publicUser(user))
  },

  logout() {
    saveSession(null)
    return delay(null)
  },

  createOrder(payload) {
    const state = loadState()
    const fieldErrors = validateOrderPayload(payload)
    if (Object.keys(fieldErrors).length > 0) {
      return fail('Check the highlighted fields.', 400, 'VALIDATION_ERROR', fieldErrors)
    }

    const customer = payload.customer
    const user = currentUser(state)
    const orderItems = []
    const requiredStock = new Map()
    let subtotal = 0
    let itemId = 1

    try {
      payload.items.forEach((itemRequest) => {
        if (itemRequest.type === 'BUILD') {
          const parts = itemRequest.parts ?? []
          if (parts.length === 0) {
            throw new LocalApiError(
              'A Forge Lab build needs at least one part.',
              400,
              'INVALID_BUILD',
            )
          }
          const seenCategories = new Set()
          const partDetails = []
          let buildTotal = 0
          parts.forEach((partRequest) => {
            const product = state.products.find(
              (entry) =>
                entry.slug === partRequest.productId && entry.available !== false,
            )
            if (!product) {
              throw new LocalApiError(
                `Product ${partRequest.productId} is no longer available.`,
                400,
                'PRODUCT_UNAVAILABLE',
              )
            }
            if (!product.builderCategory) {
              throw new LocalApiError(
                `${product.name} is not a Forge Lab component.`,
                400,
                'INVALID_BUILD',
              )
            }
            if (seenCategories.has(product.builderCategory)) {
              throw new LocalApiError(
                'Choose only one part for each build category.',
                400,
                'INVALID_BUILD',
              )
            }
            seenCategories.add(product.builderCategory)
            const quantity = Number(partRequest.quantity) || 1
            requiredStock.set(
              product.id,
              (requiredStock.get(product.id) ?? 0) + quantity,
            )
            buildTotal += product.price * quantity
            const brand = state.brands.find((entry) => entry.id === product.brandId)
            partDetails.push({
              productId: product.slug,
              name: product.name,
              brand: brand?.name ?? '',
              category: product.builderCategory,
              quantity,
              price: product.price,
            })
          })
          subtotal += buildTotal
          orderItems.push({
            id: itemId++,
            type: 'BUILD',
            productRefId: null,
            productId: null,
            productName: 'Forge Lab Custom Build',
            unitPrice: buildTotal,
            quantity: 1,
            lineTotal: buildTotal,
            details: { parts: partDetails },
          })
        } else {
          const product = state.products.find(
            (entry) =>
              entry.slug === itemRequest.productId && entry.available !== false,
          )
          if (!product) {
            throw new LocalApiError(
              `Product ${itemRequest.productId} is no longer available.`,
              400,
              'PRODUCT_UNAVAILABLE',
            )
          }
          const quantity = Number(itemRequest.quantity) || 1
          requiredStock.set(product.id, (requiredStock.get(product.id) ?? 0) + quantity)
          const lineTotal = product.price * quantity
          subtotal += lineTotal
          const brand = state.brands.find((entry) => entry.id === product.brandId)
          const category = state.categories.find((entry) => entry.id === product.categoryId)
          orderItems.push({
            id: itemId++,
            type: 'PRODUCT',
            productRefId: product.id,
            productId: product.slug,
            productName: product.name,
            unitPrice: product.price,
            quantity,
            lineTotal,
            details: {
              productId: product.slug,
              brand: brand?.name ?? '',
              category: category?.name ?? '',
              image: product.image,
              specs: product.specs ?? {},
            },
          })
        }
      })

      requiredStock.forEach((quantity, productId) => {
        const product = state.products.find((entry) => entry.id === productId)
        if (!product || product.stock < quantity) {
          throw new LocalApiError(
            product
              ? `Only ${product.stock} left of ${product.name}.`
              : 'A product in your cart is unavailable.',
            409,
            'INSUFFICIENT_STOCK',
          )
        }
      })

      requiredStock.forEach((quantity, productId) => {
        const product = state.products.find((entry) => entry.id === productId)
        product.stock -= quantity
      })
    } catch (error) {
      if (error instanceof LocalApiError) return Promise.reject(error)
      return Promise.reject(
        new LocalApiError('The order could not be placed.', 500, 'ORDER_ERROR'),
      )
    }

    const deliveryFee = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE
    const total = subtotal + deliveryFee
    const stamp = nowIso()
    const order = {
      id: nextId(state.orders),
      reference: makeReference(state),
      status: 'PLACED',
      paymentMethod: 'CASH_ON_DELIVERY',
      customer: {
        name: String(customer.name).trim(),
        phone: String(customer.phone).trim(),
        city: String(customer.city).trim(),
        address: String(customer.address).trim(),
        notes: customer.notes ? String(customer.notes).trim() : null,
      },
      subtotal: round2(subtotal),
      deliveryFee: round2(deliveryFee),
      total: round2(total),
      createdAt: stamp,
      updatedAt: stamp,
      items: orderItems,
      userId: user?.id ?? null,
    }

    state.orders.unshift(order)
    saveState()
    return delay(orderResponse(state, order))
  },

  accountOrders() {
    const state = loadState()
    const user = currentUser(state)
    if (!user) return fail('Sign in to view your orders.', 401, 'UNAUTHORIZED')
    return delay(
      state.orders
        .filter((order) => order.userId === user.id)
        .map((order) => orderResponse(state, order)),
    )
  },

  accountOrder(reference) {
    const state = loadState()
    const user = currentUser(state)
    if (!user) return fail('Sign in to view your orders.', 401, 'UNAUTHORIZED')
    const order = state.orders.find(
      (entry) => entry.reference === reference && entry.userId === user.id,
    )
    if (!order) return fail('That order does not exist.', 404, 'NOT_FOUND')
    return delay(orderResponse(state, order))
  },

  // -------------------------------------------------------------------------
  // Admin
  // -------------------------------------------------------------------------

  adminSummary() {
    const state = loadState()
    const orders = state.orders.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    const revenue = orders
      .filter((order) => order.status !== 'CANCELLED')
      .reduce((sum, order) => sum + Number(order.total), 0)
    return delay({
      productCount: state.products.length,
      lowStockCount: state.products.filter(
        (product) => product.stock > 0 && product.stock <= 5,
      ).length,
      orderCount: orders.length,
      placedCount: orders.filter((order) => order.status === 'PLACED').length,
      revenue: round2(revenue),
      recentOrders: orders.slice(0, 5).map((order) => orderResponse(state, order)),
    })
  },

  adminProducts() {
    const state = loadState()
    return delay(
      state.products
        .slice()
        .sort((a, b) => a.name.localeCompare(b.name))
        .map((product) => adminProductResponse(state, product)),
    )
  },

  adminProduct(slug) {
    const state = loadState()
    const product = state.products.find((entry) => entry.slug === slug)
    if (!product) return fail('That product does not exist.', 404, 'NOT_FOUND')
    return delay(adminProductResponse(state, product))
  },

  createProduct(payload) {
    const state = loadState()
    const validation = validateProductPayload(state, payload, null)
    if (Object.keys(validation.fieldErrors).length > 0) {
      return fail('Check the highlighted fields.', 400, 'VALIDATION_ERROR', validation.fieldErrors)
    }
    const now = nowIso()
    const product = {
      id: nextId(state.products),
      ...validation.data,
      image: validation.data.image || `/images/products/${validation.data.slug}.jpg`,
      createdAt: now,
      updatedAt: now,
    }
    state.products.push(product)
    saveState()
    return delay(adminProductResponse(state, product))
  },

  updateProduct(slug, payload) {
    const state = loadState()
    const product = state.products.find((entry) => entry.slug === slug)
    if (!product) return fail('That product does not exist.', 404, 'NOT_FOUND')
    const validation = validateProductPayload(state, payload, product)
    if (Object.keys(validation.fieldErrors).length > 0) {
      return fail('Check the highlighted fields.', 400, 'VALIDATION_ERROR', validation.fieldErrors)
    }
    Object.assign(product, validation.data, { updatedAt: nowIso() })
    saveState()
    return delay(adminProductResponse(state, product))
  },

  deleteProduct(slug) {
    const state = loadState()
    const index = state.products.findIndex((entry) => entry.slug === slug)
    if (index === -1) return fail('That product does not exist.', 404, 'NOT_FOUND')
    state.products.splice(index, 1)
    saveState()
    return delay(null)
  },

  async uploadProductImage(slug, file) {
    const state = loadState()
    const product = state.products.find((entry) => entry.slug === slug)
    if (!product) return fail('That product does not exist.', 404, 'NOT_FOUND')
    if (!file) return fail('Choose an image file.', 400, 'INVALID_FILE')
    const dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result)
      reader.onerror = () => reject(new Error('Could not read that image.'))
      reader.readAsDataURL(file)
    })
    product.image = dataUrl
    product.updatedAt = nowIso()
    saveState()
    return { image: product.image }
  },

  adminCategories() {
    const state = loadState()
    return delay(
      state.categories
        .slice()
        .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name))
        .map((category) => {
          const group = state.groups.find((entry) => entry.id === category.groupId)
          return {
            id: category.id,
            slug: category.slug,
            name: category.name,
            groupId: category.groupId,
            groupName: group?.name ?? '',
            sortOrder: category.sortOrder,
            productCount: state.products.filter(
              (product) => product.categoryId === category.id,
            ).length,
          }
        }),
    )
  },

  adminCategoryGroups() {
    const state = loadState()
    return delay(
      state.groups
        .slice()
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map((group) => ({
          id: group.id,
          slug: group.slug,
          name: group.name,
          blurb: group.blurb,
          sortOrder: group.sortOrder,
        })),
    )
  },

  createCategory(payload) {
    const state = loadState()
    const fieldErrors = {}
    const name = String(payload?.name ?? '').trim()
    if (!name) fieldErrors.name = 'Enter a category name.'
    else if (name.length > 100) fieldErrors.name = 'Category name must be 100 characters or fewer.'
    const groupId = Number(payload?.groupId)
    if (!state.groups.some((group) => group.id === groupId)) {
      fieldErrors.groupId = 'Choose a category group.'
    }
    const sortOrder = Number(payload?.sortOrder) || 0
    if (sortOrder < 0) fieldErrors.sortOrder = 'Sort order cannot be negative.'
    if (Object.keys(fieldErrors).length > 0) {
      return fail('Check the highlighted fields.', 400, 'VALIDATION_ERROR', fieldErrors)
    }
    const category = {
      id: nextId(state.categories),
      slug: uniqueSlug(
        state.categories.map((entry) => entry.slug),
        slugify(name),
      ),
      name,
      groupId,
      sortOrder,
    }
    state.categories.push(category)
    saveState()
    return delay(category)
  },

  updateCategory(id, payload) {
    const state = loadState()
    const category = state.categories.find((entry) => entry.id === Number(id))
    if (!category) return fail('That category does not exist.', 404, 'NOT_FOUND')
    const fieldErrors = {}
    const name = String(payload?.name ?? '').trim()
    if (!name) fieldErrors.name = 'Enter a category name.'
    else if (name.length > 100) fieldErrors.name = 'Category name must be 100 characters or fewer.'
    const groupId = Number(payload?.groupId)
    if (!state.groups.some((group) => group.id === groupId)) {
      fieldErrors.groupId = 'Choose a category group.'
    }
    const sortOrder = Number(payload?.sortOrder) || 0
    if (sortOrder < 0) fieldErrors.sortOrder = 'Sort order cannot be negative.'
    if (Object.keys(fieldErrors).length > 0) {
      return fail('Check the highlighted fields.', 400, 'VALIDATION_ERROR', fieldErrors)
    }
    Object.assign(category, { name, groupId, sortOrder })
    saveState()
    return delay(category)
  },

  deleteCategory(id) {
    const state = loadState()
    const numericId = Number(id)
    const category = state.categories.find((entry) => entry.id === numericId)
    if (!category) return fail('That category does not exist.', 404, 'NOT_FOUND')
    const used = state.products.some((product) => product.categoryId === numericId)
    if (used) {
      return fail(
        'Move or delete the products in this category first.',
        409,
        'CATEGORY_IN_USE',
      )
    }
    state.categories = state.categories.filter((entry) => entry.id !== numericId)
    saveState()
    return delay(null)
  },

  adminBrands() {
    const state = loadState()
    return delay(
      sortByName(state.brands).map((brand) => ({
        id: brand.id,
        slug: brand.slug,
        name: brand.name,
        productCount: state.products.filter((product) => product.brandId === brand.id)
          .length,
      })),
    )
  },

  createBrand(payload) {
    const state = loadState()
    const name = String(payload?.name ?? '').trim()
    if (!name) {
      return fail('Check the highlighted fields.', 400, 'VALIDATION_ERROR', {
        name: 'Enter a brand name.',
      })
    }
    if (name.length > 100) {
      return fail('Check the highlighted fields.', 400, 'VALIDATION_ERROR', {
        name: 'Brand name must be 100 characters or fewer.',
      })
    }
    if (
      state.brands.some((brand) => brand.name.toLowerCase() === name.toLowerCase())
    ) {
      return fail('A brand with that name already exists.', 409, 'BRAND_EXISTS')
    }
    const brand = {
      id: nextId(state.brands),
      slug: uniqueSlug(
        state.brands.map((entry) => entry.slug),
        slugify(name),
      ),
      name,
    }
    state.brands.push(brand)
    saveState()
    return delay(brand)
  },

  updateBrand(id, payload) {
    const state = loadState()
    const brand = state.brands.find((entry) => entry.id === Number(id))
    if (!brand) return fail('That brand does not exist.', 404, 'NOT_FOUND')
    const name = String(payload?.name ?? '').trim()
    if (!name) {
      return fail('Check the highlighted fields.', 400, 'VALIDATION_ERROR', {
        name: 'Enter a brand name.',
      })
    }
    if (name.length > 100) {
      return fail('Check the highlighted fields.', 400, 'VALIDATION_ERROR', {
        name: 'Brand name must be 100 characters or fewer.',
      })
    }
    if (
      state.brands.some(
        (entry) =>
          entry.id !== brand.id && entry.name.toLowerCase() === name.toLowerCase(),
      )
    ) {
      return fail('A brand with that name already exists.', 409, 'BRAND_EXISTS')
    }
    brand.name = name
    saveState()
    return delay(brand)
  },

  deleteBrand(id) {
    const state = loadState()
    const numericId = Number(id)
    const brand = state.brands.find((entry) => entry.id === numericId)
    if (!brand) return fail('That brand does not exist.', 404, 'NOT_FOUND')
    const used = state.products.some((product) => product.brandId === numericId)
    if (used) {
      return fail(
        'Move or delete the products from this brand first.',
        409,
        'BRAND_IN_USE',
      )
    }
    state.brands = state.brands.filter((entry) => entry.id !== numericId)
    saveState()
    return delay(null)
  },

  adminOrders(params = {}) {
    const state = loadState()
    const { status, q } = params
    const term = String(q ?? '').trim().toLowerCase()
    return delay(
      state.orders
        .slice()
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .filter((order) => !status || order.status === status)
        .filter(
          (order) =>
            !term ||
            order.reference.toLowerCase().includes(term) ||
            order.customer.name.toLowerCase().includes(term) ||
            order.customer.phone.includes(term),
        )
        .map((order) => orderResponse(state, order)),
    )
  },

  adminOrder(id) {
    const state = loadState()
    const order = state.orders.find((entry) => entry.id === Number(id))
    if (!order) return fail('That order does not exist.', 404, 'NOT_FOUND')
    return delay(orderResponse(state, order))
  },

  updateOrderStatus(id, status) {
    const state = loadState()
    const order = state.orders.find((entry) => entry.id === Number(id))
    if (!order) return fail('That order does not exist.', 404, 'NOT_FOUND')
    if (!ORDER_STATUSES.includes(status)) {
      return fail('Unknown order status.', 400, 'INVALID_STATUS')
    }
    if (order.status === status) return delay(orderResponse(state, order))
    if (!(TRANSITIONS[order.status] ?? []).includes(status)) {
      return fail(
        `An order that is ${order.status.toLowerCase()} cannot move to ${status.toLowerCase()}.`,
        409,
        'INVALID_STATUS_TRANSITION',
      )
    }
    if (status === 'CANCELLED') restockOrder(state, order)
    order.status = status
    order.updatedAt = nowIso()
    saveState()
    return delay(orderResponse(state, order))
  },
}

function uniqueSlug(existing, base) {
  let candidate = base || 'item'
  let suffix = 2
  while (existing.includes(candidate)) {
    candidate = `${base}-${suffix}`
    suffix += 1
  }
  return candidate
}

function validateProductPayload(state, payload, existing) {
  const fieldErrors = {}
  const name = String(payload?.name ?? '').trim()
  if (!name) fieldErrors.name = 'Enter a product name.'
  else if (name.length > 160) fieldErrors.name = 'Product name must be 160 characters or fewer.'

  const requestedSlug = String(payload?.slug ?? '').trim()
  const slug = requestedSlug
    ? slugify(requestedSlug)
    : existing?.slug || slugify(name)
  if (!slug) fieldErrors.slug = 'Enter a valid slug.'
  if (
    slug &&
    state.products.some(
      (product) => product.slug === slug && product.id !== existing?.id,
    )
  ) {
    fieldErrors.slug = 'That slug is already used by another product.'
  }

  const brandId = Number(payload?.brandId)
  if (!state.brands.some((brand) => brand.id === brandId)) {
    fieldErrors.brandId = 'Choose a brand.'
  }
  const categoryId = Number(payload?.categoryId)
  if (!state.categories.some((category) => category.id === categoryId)) {
    fieldErrors.categoryId = 'Choose a category.'
  }

  const price = Number(payload?.price)
  if (payload?.price === '' || payload?.price == null || !Number.isFinite(price) || price < 0) {
    fieldErrors.price = 'Enter a valid price.'
  }
  const oldPriceRaw = payload?.oldPrice
  const oldPrice =
    oldPriceRaw === '' || oldPriceRaw == null ? null : Number(oldPriceRaw)
  if (oldPrice != null && (!Number.isFinite(oldPrice) || oldPrice < 0)) {
    fieldErrors.oldPrice = 'Old price cannot be negative.'
  }

  const stock = Number(payload?.stock)
  if (!Number.isInteger(stock) || stock < 0) {
    fieldErrors.stock = 'Stock must be a whole number of zero or more.'
  }

  const ratingRaw = payload?.rating
  const rating =
    ratingRaw === '' || ratingRaw == null ? null : Number(ratingRaw)
  if (rating != null && (!Number.isFinite(rating) || rating < 0 || rating > 5)) {
    fieldErrors.rating = 'Rating must be between 0 and 5.'
  }

  const reviews = Number(payload?.reviews ?? 0)
  if (!Number.isInteger(reviews) || reviews < 0) {
    fieldErrors.reviews = 'Review count cannot be negative.'
  }

  const badge = String(payload?.badge ?? '').trim()
  if (badge.length > 60) fieldErrors.badge = 'Badge must be 60 characters or fewer.'

  const shortDescription = String(payload?.shortDescription ?? '').trim()
  if (!shortDescription) fieldErrors.shortDescription = 'Enter a short description.'
  else if (shortDescription.length > 255) {
    fieldErrors.shortDescription = 'Short description must be 255 characters or fewer.'
  }

  const builderCategory = String(payload?.builderCategory ?? '').trim().toLowerCase()
  if (
    builderCategory &&
    !BUILDER_CATEGORIES.some((category) => category.id === builderCategory)
  ) {
    fieldErrors.builderCategory = 'Choose a valid Forge Lab category.'
  }

  let compat = {}
  if (typeof payload?.compat === 'string' && payload.compat.trim()) {
    try {
      const parsed = JSON.parse(payload.compat)
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        fieldErrors.compat = 'Compatibility details must be a JSON object.'
      } else {
        compat = parsed
      }
    } catch {
      fieldErrors.compat = 'Compatibility details must be valid JSON.'
    }
  } else if (payload?.compat && typeof payload.compat === 'object') {
    compat = payload.compat
  }

  const specs =
    payload?.specs && typeof payload.specs === 'object' ? payload.specs : {}

  return {
    fieldErrors,
    data: {
      slug,
      name,
      brandId,
      categoryId,
      price: round2(price),
      oldPrice: oldPrice == null ? null : round2(oldPrice),
      stock,
      rating,
      reviews,
      badge: badge || null,
      featured: Boolean(payload?.featured),
      available: payload?.available !== false,
      image: existing?.image ?? '',
      shortDescription,
      description: String(payload?.description ?? '').trim() || shortDescription,
      builderCategory: builderCategory || null,
      specs,
      compat,
    },
  }
}
