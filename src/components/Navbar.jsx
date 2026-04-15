import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useLang, useStrings } from '../LangContext'
import './Navbar.css'

export default function Navbar({ inside }) {
  const { isLatin, toggle } = useLang()
  const s = useStrings()
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <nav className={`nav ${inside ? 'nav--inside' : ''}`}>
      <Link to="/" className="nav-logo">
        <div className="nav-logo-icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
            <circle cx="9" cy="7" r="4"/>
            <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
            <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
          </svg>
        </div>
        <span className="nav-logo-text">TazaAua</span>
      </Link>

      <div className={`nav-links ${menuOpen ? 'nav-links--open' : ''}`}>
        <a href="/#about" className="nav-link" onClick={() => setMenuOpen(false)}>{s.nav.about}</a>
        <a href="/#features" className="nav-link" onClick={() => setMenuOpen(false)}>{s.nav.features}</a>
        <a href="/#team" className="nav-link" onClick={() => setMenuOpen(false)}>{s.nav.team}</a>
        <a href="/#faq" className="nav-link" onClick={() => setMenuOpen(false)}>FAQ</a>
      </div>

      <div className="nav-right">
        <button className="nav-lang" onClick={toggle}>
          {isLatin ? s.langSwitch.cyr : s.langSwitch.lat}
        </button>
        <Link to="/demo" className="nav-cta">
          {s.nav.demo}
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </Link>
        <button className="nav-burger" onClick={() => setMenuOpen(!menuOpen)}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            {menuOpen
              ? <><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>
              : <><line x1="3" y1="7" x2="21" y2="7"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="17" x2="21" y2="17"/></>
            }
          </svg>
        </button>
      </div>
    </nav>
  )
}
