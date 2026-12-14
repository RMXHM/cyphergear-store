/**
 * Frontend-only API surface.
 *
 * The store used to talk to a Spring Boot service through these helpers. They
 * now resolve against the local, browser-persisted catalogue in
 * `localStore.js`, so every page keeps the same call signature without a
 * server, database or network request.
 */
import { localApi } from './localStore'

export const api = {
  health: () => localApi.health(),
  home: () => localApi.home(),
  catalog: () => localApi.catalog(),
  products: (params) => localApi.products(params),
  product: (id) => localApi.product(id),
  forgeLab: () => localApi.forgeLab(),

  me: () => localApi.me(),
  login: (payload) => localApi.login(payload),
  register: (payload) => localApi.register(payload),
  logout: () => localApi.logout(),

  createOrder: (payload) => localApi.createOrder(payload),
  accountOrders: () => localApi.accountOrders(),
  accountOrder: (reference) => localApi.accountOrder(reference),

  adminSummary: () => localApi.adminSummary(),
  adminProducts: () => localApi.adminProducts(),
  adminProduct: (slug) => localApi.adminProduct(slug),
  createProduct: (payload) => localApi.createProduct(payload),
  updateProduct: (slug, payload) => localApi.updateProduct(slug, payload),
  deleteProduct: (slug) => localApi.deleteProduct(slug),
  uploadProductImage: (slug, file) => localApi.uploadProductImage(slug, file),

  adminCategories: () => localApi.adminCategories(),
  adminCategoryGroups: () => localApi.adminCategoryGroups(),
  createCategory: (payload) => localApi.createCategory(payload),
  updateCategory: (id, payload) => localApi.updateCategory(id, payload),
  deleteCategory: (id) => localApi.deleteCategory(id),

  adminBrands: () => localApi.adminBrands(),
  createBrand: (payload) => localApi.createBrand(payload),
  updateBrand: (id, payload) => localApi.updateBrand(id, payload),
  deleteBrand: (id) => localApi.deleteBrand(id),

  adminOrders: (params) => localApi.adminOrders(params),
  adminOrder: (id) => localApi.adminOrder(id),
  updateOrderStatus: (id, status) => localApi.updateOrderStatus(id, status),
}
