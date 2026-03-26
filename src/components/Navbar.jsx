import { Link } from 'react-router-dom'
import { useLang, useStrings } from '../LangContext'
import './Navbar.css'

export default function Navbar({ inside }) {
  const { isLatin, toggle } = useLang()
  const s = useStrings()

  return (
    <nav className={`nav ${inside ? 'nav--inside' : ''}`}>
      <Link to="/" className="nav-logo">
        <span className="nav-star">&#10022;</span>
        <span>TazaAua</span>
      </Link>
      <div className="nav-center">
        <a href="/#about" className="nav-link">{s.nav.about}</a>
        <a href="/#features" className="nav-link">{s.nav.features}</a>
        <a href="/#team" className="nav-link">{s.nav.team}</a>
        <a href="/#faq" className="nav-link">FAQ</a>
      </div>
      <div className="nav-right">
        <button className="nav-link nav-lang" onClick={toggle}>
          {isLatin ? s.langSwitch.cyr : s.langSwitch.lat}
        </button>
        <Link to="/demo" className="nav-cta">
          {s.nav.demo}
        </Link>
      </div>
    </nav>
  )
}
