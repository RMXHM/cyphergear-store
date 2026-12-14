import { Link } from 'react-router-dom'
import { Cpu } from 'lucide-react'

const CURRENT_YEAR = new Date().getFullYear()

function Footer() {
  return (
    <footer className="site-footer">
      <div className="container site-footer__inner">
        <div className="site-footer__brand">
          <Cpu size={18} strokeWidth={2.2} aria-hidden="true" />
          <span>CYPHERGEAR</span>
        </div>
        <p className="site-footer__text">
          Build better. Play harder. Gaming hardware, chosen with care.
        </p>
        <p className="site-footer__meta">
          &copy; {CURRENT_YEAR} CYPHERGEAR. All rights reserved.
          <span className="site-footer__sep" aria-hidden="true">
            ·
          </span>
          <Link to="/credits">Image credits</Link>
        </p>
      </div>
    </footer>
  )
}

export default Footer
