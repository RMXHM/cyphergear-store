import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { Cpu, Menu, ShoppingCart, X } from 'lucide-react'
import { useCart } from '../../hooks/useCart'

const navLinks = [
  { to: '/', label: 'Home', end: true },
  { to: '/explore', label: 'Explore' },
  { to: '/forge-lab', label: 'Forge Lab' },
]

function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const { itemCount } = useCart()

  const closeMenu = () => setIsOpen(false)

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
    </header>
  )
}

export default Navbar
