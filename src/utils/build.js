/**
 * Turns a Forge Lab selection into a cart line.
 * Pure function so the same build always produces the same cart id.
 */
export function createBuildItem(selected, partCategories) {
  const partList = partCategories
    .map((category) => {
      const part = selected[category.id]
      if (!part) return null

      return {
        category: category.id,
        label: category.label,
        id: part.id,
        name: part.name,
        brand: part.brand,
        price: part.price,
      }
    })
    .filter(Boolean)

  if (partList.length === 0) return null

  const total = partList.reduce((sum, part) => sum + part.price, 0)
  const partIds = partList
    .map((part) => part.id)
    .sort()
    .join('+')

  const specs = Object.fromEntries(
    partList.map((part) => [part.label, `${part.brand} ${part.name}`]),
  )

  return {
    id: `forge-build-${partIds}`,
    name: 'Forge Lab Custom Build',
    brand: 'CYPHERGEAR',
    category: 'Custom build',
    price: total,
    stock: 1,
    isBuild: true,
    parts: partList.map((part) => ({
      category: part.category,
      label: part.label,
      name: part.name,
      brand: part.brand,
      price: part.price,
    })),
    specs,
    shortDescription: partList.map((part) => part.name).join(' · '),
    description:
      'A complete PC assembled and compatibility-checked in Forge Lab. Final parts are confirmed by our team before dispatch.',
  }
}
