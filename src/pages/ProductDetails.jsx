import { useParams } from 'react-router-dom'
import { PackageSearch } from 'lucide-react'
import PagePlaceholder from '../components/common/PagePlaceholder'
import { getProductById } from '../data/products'

function ProductDetails() {
  const { id } = useParams()
  const product = getProductById(id)

  return (
    <PagePlaceholder
      icon={PackageSearch}
      eyebrow="Product"
      title={product ? product.name : 'Product details'}
      description={
        product
          ? product.shortDescription
          : 'The product route is ready. Product content will be loaded from the local catalogue.'
      }
      note={
        product
          ? `Next phase: gallery, specs, quantity picker and an add-to-cart action for "${product.name}".`
          : `No local product matches "${id ?? 'this id'}". The route is wired and will render details once the catalogue is connected.`
      }
    />
  )
}

export default ProductDetails
