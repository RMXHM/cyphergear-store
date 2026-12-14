import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BadgeCheck,
  Check,
  Clapperboard,
  Code2,
  Headset,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trophy,
  Truck,
  Wallet,
  Wrench,
  Zap,
} from 'lucide-react'
import ProductCard from '../components/products/ProductCard'
import { categoryIcons, fallbackCategoryIcon } from '../components/products/categoryIcons'
import LoadingPanel from '../components/common/LoadingPanel'
import ErrorPanel from '../components/common/ErrorPanel'
import { api } from '../api/endpoints'
import { productArt } from '../components/products/productArt'
import { useApiResource } from '../hooks/useApiResource'
import { filterProducts, formatPrice } from '../utils/catalog'

/**
 * Spotlight artwork: the SVG illustration sits underneath and the licensed
 * photograph fades in over it. If the photo is missing, the illustration is
 * still shown, so the hero never renders an empty box.
 */
function SpotlightMedia({ product }) {
  const [failed, setFailed] = useState(false)
  const [loaded, setLoaded] = useState(false)

  return (
    <div className="hero__spotlight-media" aria-hidden="true">
      <img className="hero__spotlight-art" src={productArt(product)} alt="" />
      {product.image && !failed && (
        <img
          className={`hero__spotlight-photo${loaded ? ' is-loaded' : ''}`}
          src={product.image}
          alt=""
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
        />
      )}
    </div>
  )
}

const collections = [
  {
    id: 'budget-gaming',
    title: 'Budget Gaming',
    blurb: 'Smart picks under 1 500 MAD that still punch above their price.',
    icon: Wallet,
    to: '/explore?maxPrice=1500&sort=price-asc',
    filters: { maxPrice: 1500 },
  },
  {
    id: 'competitive-gaming',
    title: 'Competitive Gaming',
    blurb: 'Fast panels and low-latency peripherals for ranked play.',
    icon: Trophy,
    to: '/explore?groups=gaming-peripherals,monitors&sort=price-desc',
    filters: { groups: ['gaming-peripherals', 'monitors'] },
  },
  {
    id: 'developer-setup',
    title: 'Developer Setup',
    blurb: 'Sharp screens, reliable power and a desk built for long sessions.',
    icon: Code2,
    to: '/explore?groups=monitors,pc-components,chairs-desks&sort=price-asc',
    filters: { groups: ['monitors', 'pc-components', 'chairs-desks'] },
  },
  {
    id: 'creator-workstation',
    title: 'Creator Workstation',
    blurb: 'Capture, light and monitor your work with a clean creator stack.',
    icon: Clapperboard,
    to: '/explore?groups=streaming-creator,audio,monitors&sort=price-asc',
    filters: { groups: ['streaming-creator', 'audio', 'monitors'] },
  },
]

const services = [
  {
    icon: Truck,
    title: 'Delivery across Morocco',
    text: '2–4 working days to major cities. Free delivery on orders over 1 500 MAD.',
  },
  {
    icon: ShieldCheck,
    title: '2-year warranty',
    text: 'Every product is covered by a local warranty handled by our team.',
  },
  {
    icon: RotateCcw,
    title: '7-day returns',
    text: 'Changed your mind? Return unused gear in its original packaging.',
  },
  {
    icon: Headset,
    title: 'Support that answers',
    text: 'Build advice and order help from 9:00 to 19:00, Monday to Saturday.',
  },
]

function Home() {
  const { data, loading, error, reload } = useApiResource(() => api.home(), [])

  if (loading) {
    return (
      <div className="home">
        <section className="hero hero--loading">
          <LoadingPanel title="Loading the store" message="Fetching featured gear and categories…" />
        </section>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="home">
        <section className="hero hero--loading">
          <ErrorPanel
            title="The store could not load"
            error={error}
            onRetry={reload}
          />
        </section>
      </div>
    )
  }

  const { featured, spotlight, groups, products } = data
  const featuredProducts = (featured ?? []).slice(0, 4)

  return (
    <div className="home">
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero__copy">
          <p className="hero__eyebrow">
            <Sparkles size={15} strokeWidth={2.4} aria-hidden="true" />
            Morocco&apos;s gaming &amp; tech store
          </p>
          <h1 className="hero__title" id="hero-title">
            Gear that earns its place on your desk
            <span className="hero__dot">.</span>
          </h1>
          <p className="hero__lead">
            Hand-picked PC components, peripherals and creator gear — with clear
            pricing in MAD, honest stock counts and a team that actually builds.
          </p>
          <div className="hero__actions">
            <Link to="/explore" className="btn btn--primary">
              Explore products
              <ArrowRight size={18} strokeWidth={2.4} aria-hidden="true" />
            </Link>
            <Link to="/forge-lab" className="btn btn--secondary">
              <Wrench size={18} strokeWidth={2.2} aria-hidden="true" />
              Open Forge Lab
            </Link>
          </div>
          <ul className="hero__trust">
            <li>
              <Truck size={17} strokeWidth={2.2} aria-hidden="true" />
              Cash on delivery
            </li>
            <li>
              <ShieldCheck size={17} strokeWidth={2.2} aria-hidden="true" />
              2-year warranty
            </li>
            <li>
              <BadgeCheck size={17} strokeWidth={2.2} aria-hidden="true" />
              Tested in-store
            </li>
          </ul>
        </div>

        {spotlight && (
          <aside className="hero__spotlight" aria-label="Build spotlight">
            <p className="hero__spotlight-label">Build spotlight</p>
            <div className="hero__spotlight-head">
              <span className="hero__spotlight-icon" aria-hidden="true">
                <Zap size={24} strokeWidth={2.2} />
              </span>
              <div>
                <p className="hero__spotlight-brand">{spotlight.brand}</p>
                <h2>{spotlight.name}</h2>
              </div>
            </div>
            <SpotlightMedia product={spotlight} />
            <dl className="hero__specs">
              {Object.entries(spotlight.specs ?? {})
                .slice(0, 3)
                .map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
            </dl>
            <div className="hero__spotlight-footer">
              <p className="hero__spotlight-price">
                {formatPrice(spotlight.price)}
              </p>
              <Link
                to={`/product/${spotlight.id}`}
                className="hero__spotlight-link"
              >
                View product
                <ArrowRight size={16} strokeWidth={2.4} aria-hidden="true" />
              </Link>
            </div>
          </aside>
        )}
      </section>

      <section className="section" aria-labelledby="categories-title">
        <div className="section-heading">
          <div>
            <p className="section-heading__eyebrow">Shop by category</p>
            <h2 id="categories-title">Start with the right gear</h2>
          </div>
          <Link to="/explore" className="section-heading__link">
            All products
            <ArrowRight size={16} strokeWidth={2.4} aria-hidden="true" />
          </Link>
        </div>

        <div className="category-grid">
          {groups.map((group) => {
            const Icon = categoryIcons[group.id] ?? fallbackCategoryIcon
            return (
              <Link
                key={group.id}
                to={`/explore?groups=${group.id}`}
                className="category-card"
              >
                <span className="category-card__icon" aria-hidden="true">
                  <Icon size={24} strokeWidth={2} />
                </span>
                <h3>{group.name}</h3>
                <p>{group.blurb}</p>
                <span className="category-card__meta">
                  {group.count} {group.count === 1 ? 'product' : 'products'}
                  <ArrowRight size={16} strokeWidth={2.4} aria-hidden="true" />
                </span>
              </Link>
            )
          })}
        </div>
      </section>

      <section className="section" aria-labelledby="featured-title">
        <div className="section-heading">
          <div>
            <p className="section-heading__eyebrow">Featured gear</p>
            <h2 id="featured-title">Picked by the people who build here</h2>
          </div>
          <Link to="/explore" className="section-heading__link">
            Browse all
            <ArrowRight size={16} strokeWidth={2.4} aria-hidden="true" />
          </Link>
        </div>

        {featuredProducts.length > 0 ? (
          <div className="product-grid">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="card empty-state">
            <h2>No featured products yet</h2>
            <p>New gear is being added. Browse the full catalogue meanwhile.</p>
            <Link to="/explore" className="btn btn--primary">
              Explore products
            </Link>
          </div>
        )}
      </section>

      <section className="forge-promo" aria-labelledby="forge-title">
        <div className="forge-promo__body">
          <p className="forge-promo__eyebrow">
            <Wrench size={16} strokeWidth={2.2} aria-hidden="true" />
            Forge Lab
          </p>
          <h2 id="forge-title">Build it once. Build it right.</h2>
          <p>
            Pick your parts and let Forge Lab check the details that stop a build
            cold — before you spend a dirham.
          </p>
          <ul className="forge-promo__checks">
            <li>
              <Check size={18} strokeWidth={2.6} aria-hidden="true" />
              Socket and chipset match
            </li>
            <li>
              <Check size={18} strokeWidth={2.6} aria-hidden="true" />
              GPU and cooler clearance
            </li>
            <li>
              <Check size={18} strokeWidth={2.6} aria-hidden="true" />
              Power headroom for your parts
            </li>
          </ul>
          <Link to="/forge-lab" className="btn btn--primary">
            Open Forge Lab
            <ArrowRight size={18} strokeWidth={2.4} aria-hidden="true" />
          </Link>
        </div>

        <div className="forge-promo__panel" aria-label="Compatibility check preview">
          <p className="mono-label">Compatibility check</p>
          <div className="forge-promo__line">
            <span>CPU socket</span>
            <strong>AM5 · match</strong>
          </div>
          <div className="forge-promo__line">
            <span>Memory type</span>
            <strong>DDR5 · match</strong>
          </div>
          <div className="forge-promo__line">
            <span>GPU clearance</span>
            <strong>355 mm · fits</strong>
          </div>
          <div className="forge-promo__line">
            <span>PSU headroom</span>
            <strong>850 W · 180 W spare</strong>
          </div>
          <p className="forge-promo__note">
            Checks run against the live parts catalogue. No account needed.
          </p>
        </div>
      </section>

      <section className="section" aria-labelledby="collections-title">
        <div className="section-heading">
          <div>
            <p className="section-heading__eyebrow">Curated collections</p>
            <h2 id="collections-title">Shop by how you play and work</h2>
          </div>
        </div>

        <div className="collection-grid">
          {collections.map((collection) => {
            const Icon = collection.icon
            const count = filterProducts(products, collection.filters).length

            return (
              <Link
                key={collection.id}
                to={collection.to}
                className="collection-card"
              >
                <span className="collection-card__icon" aria-hidden="true">
                  <Icon size={22} strokeWidth={2.1} />
                </span>
                <h3>{collection.title}</h3>
                <p>{collection.blurb}</p>
                <span className="collection-card__meta">
                  {count} {count === 1 ? 'product' : 'products'}
                  <ArrowRight size={16} strokeWidth={2.4} aria-hidden="true" />
                </span>
              </Link>
            )
          })}
        </div>
      </section>

      <section className="section" aria-labelledby="services-title">
        <div className="section-heading">
          <div>
            <p className="section-heading__eyebrow">The practical bits</p>
            <h2 id="services-title">Shopping with confidence</h2>
          </div>
        </div>

        <div className="service-grid">
          {services.map(({ icon: Icon, title, text }) => (
            <article key={title} className="service-card">
              <span className="service-card__icon" aria-hidden="true">
                <Icon size={22} strokeWidth={2} />
              </span>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}

export default Home
