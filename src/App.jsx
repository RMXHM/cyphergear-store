import { Route, Routes } from 'react-router-dom'
import Layout from './components/layout/Layout'
import PagePlaceholder from './components/common/PagePlaceholder'
import Home from './pages/Home'
import Explore from './pages/Explore'
import ProductDetails from './pages/ProductDetails'
import ForgeLab from './pages/ForgeLab'
import Checkout from './pages/Checkout'
import { MapPinOff } from 'lucide-react'

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/explore" element={<Explore />} />
        <Route path="/product/:id" element={<ProductDetails />} />
        <Route path="/forge-lab" element={<ForgeLab />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route
          path="*"
          element={
            <PagePlaceholder
              icon={MapPinOff}
              eyebrow="404"
              title="Page not found"
              description="That route does not exist yet. Use the navigation above to get back to the store."
              note="Check the URL, or head back to Home to continue browsing."
            />
          }
        />
      </Route>
    </Routes>
  )
}

export default App
