import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  Cpu,
  Menu,
  Search,
  ShieldCheck,
  ShoppingCart,
  UserRound,
  X,
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { useCart } from '../../hooks/useCart'

const navLinks = [
  { to: '/', label: 'Home', end: true },
  { to: '/explore', label: 'Explore' },
  { to: '/forge-lab', label: 'Forge Lab' },
]

// Mirrors the catalogue groups exposed by the API so the header can link
// straight into a filtered Explore view.
const categoryLinks = [
  { id: 'pc-components', label: 'PC Components' },
  { id: 'gaming-peripherals', label: 'Peripherals' },
  { id: 'monitors', label: 'Monitors' },
  { id: 'audio', label: 'Audio' },
  { id: 'chairs-desks', label: 'Chairs & Desks' },
  { id: 'streaming-creator', label: 'Creator Gear' },
]

function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const [term, setTerm] = useState('')
  const navigate = useNavigate()
  const { itemCount } = useCart()
  const { user, loading } = useAuth()

  const closeMenu = () => setIsOpen(false)

  const submitSearch = (event) => {
    event.preventDefault()
    const query = term.trim()
    if (!query) return
    navigate(`/explore?q=${encodeURIComponent(query)}`)
    setTerm('')
    closeMenu()
  }

  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <NavLink to="/" className="brand" onClick={closeMenu}>
          <span className="brand__mark" aria-hidden="true">
            <Cpu size={22} strokeWidth={2.2} />
          </span>
          <span className="brand__name">
            CYPHER<span className="brand__accent">GEAR</span>
          </span>
        </NavLink>

        <form className="header-search" role="search" onSubmit={submitSearch}>
          <label className="sr-only" htmlFor="header-search-input">
            Search products
          </label>
          <Search size={17} strokeWidth={2.2} aria-hidden="true" />
          <input
            id="header-search-input"
            type="search"
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            placeholder="Search components…"
            autoComplete="off"
          />
        </form>

        <nav
          id="primary-navigation"
          className={`site-nav${isOpen ? ' is-open' : ''}`}
          aria-label="Primary"
        >
          <ul className="site-nav__list">
            {navLinks.map((link) => (
              <li key={link.to}>
                <NavLink
                  to={link.to}
                  end={link.end}
                  className={({ isActive }) =>
                    `site-nav__link${isActive ? ' is-active' : ''}`
                  }
                  onClick={closeMenu}
                >
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="site-header__actions">
          {!loading && (
            <NavLink
              to={user ? '/account' : '/login'}
              className="account-link"
              onClick={closeMenu}
              aria-label={user ? `Account, ${user.name}` : 'Sign in'}
            >
              {user?.role === 'ADMIN' ? (
                <ShieldCheck size={20} strokeWidth={2.2} aria-hidden="true" />
              ) : (
                <UserRound size={20} strokeWidth={2.2} aria-hidden="true" />
              )}
              <span className="account-link__label">
                {user ? user.name.split(' ')[0] : 'Sign in'}
              </span>
            </NavLink>
          )}

          <NavLink
            to="/checkout"
            className="cart-link"
            aria-label={`Cart, ${itemCount} ${itemCount === 1 ? 'item' : 'items'}`}
            onClick={closeMenu}
          >
            <ShoppingCart size={20} strokeWidth={2.2} aria-hidden="true" />
            <span className="cart-link__label">Cart</span>
            {itemCount > 0 && (
              <span className="cart-link__count" aria-hidden="true">
                {itemCount}
              </span>
            )}
          </NavLink>

          <button
            type="button"
            className="nav-toggle"
            aria-expanded={isOpen}
            aria-controls="primary-navigation"
            aria-label={isOpen ? 'Close navigation' : 'Open navigation'}
            onClick={() => setIsOpen((open) => !open)}
          >
            {isOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      <nav className="category-bar" aria-label="Product categories">
        <div className="container category-bar__inner">
          {categoryLinks.map((category) => (
            <NavLink
              key={category.id}
              to={`/explore?groups=${category.id}`}
              className="category-bar__link"
            >
              {category.label}
            </NavLink>
          ))}
          <NavLink to="/explore" className="category-bar__link category-bar__link--all">
            All products
          </NavLink>
        </div>
      </nav>
    </header>
  )
}

export default Navbar
