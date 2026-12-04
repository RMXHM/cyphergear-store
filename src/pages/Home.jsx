import { Link } from 'react-router-dom'
import { ArrowRight, Compass, ShoppingBag, Wrench } from 'lucide-react'

const paths = [
  {
    to: '/explore',
    icon: Compass,
    title: 'Explore',
    text: 'Browse the local product catalogue and filter by category.',
  },
  {
    to: '/forge-lab',
    icon: Wrench,
    title: 'Forge Lab',
    text: 'Pick PC parts and check compatibility before you buy.',
  },
  {
    to: '/checkout',
    icon: ShoppingBag,
    title: 'Checkout',
    text: 'Review cart items stored in React state.',
  },
]

function Home() {
  return (
    <div className="home">
      <section className="hero">
        <p className="hero__eyebrow">Project foundation</p>
        <h1 className="hero__title">
          Gear that keeps up<span className="hero__dot">.</span>
        </h1>
        <p className="hero__lead">
          CYPHERGEAR is a bright, high-contrast tech store built with React,
          Vite and local data. The shell is ready — product pages come next.
        </p>
        <div className="hero__actions">
          <Link to="/explore" className="btn btn--primary">
            Explore products
            <ArrowRight size={18} strokeWidth={2.4} aria-hidden="true" />
          </Link>
          <Link to="/forge-lab" className="btn btn--secondary">
            Open Forge Lab
          </Link>
        </div>
      </section>

      <section className="path-grid" aria-label="Store sections">
        {paths.map(({ to, icon: Icon, title, text }) => (
          <Link key={to} to={to} className="card path-card">
            <span className="path-card__icon" aria-hidden="true">
              <Icon size={22} strokeWidth={2} />
            </span>
            <h2 className="path-card__title">{title}</h2>
            <p className="path-card__text">{text}</p>
            <span className="path-card__link">
              Coming next
              <ArrowRight size={16} strokeWidth={2.4} aria-hidden="true" />
            </span>
          </Link>
        ))}
      </section>
    </div>
  )
}

export default Home
