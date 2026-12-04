import { ShoppingBag } from 'lucide-react'
import PagePlaceholder from '../components/common/PagePlaceholder'
import { useCart } from '../hooks/useCart'
import { formatPrice } from '../utils/catalog'

function Checkout() {
  const { itemCount, subtotal } = useCart()

  return (
    <PagePlaceholder
      icon={ShoppingBag}
      eyebrow="Cart"
      title="Checkout"
      description="The cart context is live. Items added anywhere in the app will appear here and persist in localStorage."
      note={`Current cart: ${itemCount} ${itemCount === 1 ? 'item' : 'items'}, subtotal ${formatPrice(subtotal)}. Next phase: cart lines, quantity controls and an order summary.`}
    />
  )
}

export default Checkout
