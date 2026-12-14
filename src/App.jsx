import { Route, Routes } from 'react-router-dom'
import { MapPinOff } from 'lucide-react'
import Layout from './components/layout/Layout'
import PagePlaceholder from './components/common/PagePlaceholder'
import Home from './pages/Home'
import Explore from './pages/Explore'
import ProductDetails from './pages/ProductDetails'
import ForgeLab from './pages/ForgeLab'
import Checkout from './pages/Checkout'
import Login from './pages/Login'
import Register from './pages/Register'
import Account from './pages/Account'
import Credits from './pages/Credits'
import AdminLayout from './pages/admin/AdminLayout'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminProducts from './pages/admin/AdminProducts'
import AdminCategories from './pages/admin/AdminCategories'
import AdminBrands from './pages/admin/AdminBrands'
import AdminOrders from './pages/admin/AdminOrders'

function NotFound() {
  return (
    <PagePlaceholder
      icon={MapPinOff}
      eyebrow="404"
      title="Page not found"
      description="That route does not exist yet. Use the navigation above to get back to the store."
      note="Check the URL, or head back to Home to continue browsing."
    />
  )
}

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/explore" element={<Explore />} />
        <Route path="/product/:id" element={<ProductDetails />} />
        <Route path="/forge-lab" element={<ForgeLab />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/account" element={<Account />} />
        <Route path="/credits" element={<Credits />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<AdminDashboard />} />
        <Route path="products" element={<AdminProducts />} />
        <Route path="categories" element={<AdminCategories />} />
        <Route path="brands" element={<AdminBrands />} />
        <Route path="orders" element={<AdminOrders />} />
      </Route>
    </Routes>
  )
}

export default App
