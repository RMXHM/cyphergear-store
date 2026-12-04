import { Compass } from 'lucide-react'
import PagePlaceholder from '../components/common/PagePlaceholder'

function Explore() {
  return (
    <PagePlaceholder
      icon={Compass}
      eyebrow="Catalogue"
      title="Explore the store"
      description="Keyboards, monitors, audio, graphics cards and more. The product grid will read from src/data/products.js."
      note="Next phase: category filters, product cards, search and sorting. The local catalogue already includes eight products with pricing and specs."
    />
  )
}

export default Explore
