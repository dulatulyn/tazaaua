import { useState } from 'react'
import { Link } from 'react-router-dom'
import { QRCodeSVG } from 'qrcode.react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { useStrings, useT } from '../LangContext'
import './Landing.css'

const ALMATY_IMG = 'https://kazpravda.kz/media/news/2024/03/04/%D0%B0%D0%BB%D0%BC%D0%B0%D1%82%D1%8B.jpg'

const TEAM = [
  { name: 'Дулатұлы Нұрасыл', role: 'AI Engineer', initials: 'ДН', photo: '/team/nurasyl.jpg' },
  { name: 'Сердар Дүндар', role: 'Frontend-әзірлеуші', initials: 'СД', photo: '/team/serdar.jpg' },
  { name: 'Маралбекұлы Ерсайын', role: 'Data Analyst', initials: 'МЕ', photo: '/team/ersaiyn.jpg' },
  { name: 'Шади Ырысбек', role: 'UI/UX дизайнер', initials: 'ШЫ', photo: '/team/shadi.jpg' },
  { name: 'Альжанов Аділжан', role: 'DevOps инженер', initials: 'АА', photo: null },
  { name: 'Едіге', role: 'Frontend-әзірлеуші', initials: 'Е', photo: null },
]

const FAQ_DATA = [
  { q: 'TazaAua деген не?', a: 'TazaAua — Алматы қаласындағы атмосфералық ауаның ластану деңгейін нақты уақыт режимінде бақылауға арналған веб-платформа. Ашық деректер көздерін (Air Quality API) пайдаланып, AQI, PM2.5, PM10 және басқа да көрсеткіштерді визуализациялайды.' },
  { q: 'AQI (Air Quality Index) деген не?', a: 'AQI — ауа сапасының стандартталған индексі. 0-50: жақсы деңгей, сыртта серуендеуге қолайлы. 51-100: қанағаттанарлық. 101-150: сезімтал топтарға (балалар, қарттар, демікпесі бар адамдар) зиянды. 151-200: зиянды, респиратор тағу ұсынылады. 200+: қауіпті, сыртқа шықпау керек.' },
  { q: 'PM2.5 және PM10 айырмашылығы қандай?', a: 'PM2.5 — аэродинамикалық диаметрі 2.5 микрометрден (мкм) кіші тоқтатылған бөлшектер. Олар өкпенің альвеолаларына дейін еніп, қан айналымына түседі. PM10 — диаметрі 10 мкм-ге дейінгі бөлшектер, жоғарғы тыныс алу жолдарында тұрады. PM2.5 денсаулыққа әлдеқайда қауіптірек, себебі тереңірек енеді.' },
  { q: 'Деректер қайдан алынады?', a: 'Платформа IQAir AirVisual API мен Open-Meteo Air Quality API ашық деректер көздерін пайдаланады. Бұл жүйелер бүкіл әлемдегі мониторинг стансаларынан деректер жинап, стандартталған API арқылы ұсынады.' },
  { q: 'Алматыдағы ауа ластануының негізгі себептері қандай?', a: 'Негізгі антропогенді көздер: автокөлік газдары (шамамен 70%), жылу электр стансалары (ЖЭС), өнеркәсіп кәсіпорындары және жеке секторлардағы көмір жағу. Табиғи фактор — қаланың тау бөктеріндегі орналасуы, бұл температуралық инверсия құбылысын тудырып, ластаушы заттардың таралуына кедергі келтіреді.' },
]

const DEPLOY_URL = import.meta.env.VITE_DEPLOY_URL || 'https://tazaaua.vercel.app'

export default function Landing() {
  const s = useStrings()
  const t = useT()
  const [activeFeature, setActiveFeature] = useState(1)
  const [openFaq, setOpenFaq] = useState(0)
  const [qrOpen, setQrOpen] = useState(false)

  const features = [
    { icon: <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v4m0 12v4M2 12h4m12 0h4" /><circle cx="12" cy="12" r="6" /></svg>, title: s.features.f1title, text: s.features.f1text },
    { icon: <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l5.447 2.724A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" /></svg>, title: s.features.f2title, text: s.features.f2text },
    { icon: <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>, title: s.features.f3title, text: s.features.f3text },
    { icon: <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>, title: s.features.f4title, text: s.features.f4text },
  ]

  return (
    <div className="page">

      {/* QR MODAL */}
      {qrOpen && (
        <div className="qr-overlay" onClick={() => setQrOpen(false)}>
          <div className="qr-modal" onClick={(e) => e.stopPropagation()}>
            <QRCodeSVG value={`${DEPLOY_URL}/demo`} size={240} level="H" bgColor="transparent" fgColor="#0f172a" />
            <span className="qr-modal-lbl">{t('Телефонмен сканерлеңіз')}</span>
            <span className="qr-modal-url">{DEPLOY_URL}</span>
          </div>
        </div>
      )}

      {/* HERO */}
      <div className="hero">
        <Navbar inside />
        <div className="hero-content">
          <div className="hero-badge">{s.hero.badge}</div>
          <h1 className="hero-h1">
            {s.hero.titleStart}
            <br />
            <span className="hero-h1-accent">{s.hero.titleHighlight}</span>
          </h1>
          <p className="hero-desc">{s.hero.subtitle}</p>
          <div className="hero-btns">
            <Link to="/demo" className="btn-primary">
              {s.hero.ctaPrimary}
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </Link>
            <a href="#problem" className="btn-outline">{s.hero.ctaSecondary}</a>
          </div>
          <div className="hero-stats">
            <div className="hstat">
              <span className="hstat-val">PM2.5</span>
              <span className="hstat-lbl">{s.hero.stat1label}</span>
            </div>
            <div className="hstat-divider" />
            <div className="hstat">
              <span className="hstat-val">PM10</span>
              <span className="hstat-lbl">{s.hero.stat2label}</span>
            </div>
            <div className="hstat-divider" />
            <div className="hstat">
              <span className="hstat-val">AQI</span>
              <span className="hstat-lbl">{s.hero.stat3label}</span>
            </div>
          </div>
        </div>
        <div className="hero-visual">
          <div className="hero-img" style={{ backgroundImage: `url(${ALMATY_IMG})` }} />
          <div className="hero-overlay-tags">
            <span className="hero-tag">{t('Нақты уақыт')}</span>
            <span className="hero-tag hero-tag--accent">{t('Алматы')} &middot; {t('Ауа мониторингі')}</span>
          </div>
        </div>
      </div>

      {/* STATISTICS — масштаб проблемы */}
      <section id="problem" className="stats-sec">
        <div className="sec-w">
          <span className="sec-badge">{s.stats.badge}</span>
          <h2 className="sec-h2">{s.stats.title}</h2>
          <p className="sec-sub">{s.stats.subtitle}</p>
          <div className="stats-grid">
            {[
              { value: s.stats.s1value, label: s.stats.s1label, desc: s.stats.s1desc, color: '#ef4444' },
              { value: s.stats.s2value, label: s.stats.s2label, desc: s.stats.s2desc, color: '#f97316' },
              { value: s.stats.s3value, label: s.stats.s3label, desc: s.stats.s3desc, color: '#a855f7' },
              { value: s.stats.s4value, label: s.stats.s4label, desc: s.stats.s4desc, color: '#64748b' },
            ].map((item, i) => (
              <div className="stat-card" key={i}>
                <div className="stat-indicator" style={{ background: item.color }} />
                <div className="stat-value" style={{ color: item.color }}>{item.value}</div>
                <div className="stat-label">{item.label}</div>
                <p className="stat-desc">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PROBLEM & SOLUTION */}
      <section id="about" className="sec sec--alt">
        <div className="sec-w">
          <span className="sec-badge">{s.about.badge}</span>
          <h2 className="sec-h2">
            {t('Алматыдағы ауа')} <span className="gradient-text">{t('ластануы')}</span>
          </h2>
          <p className="sec-sub sec-sub--wide">{s.about.title}</p>
          <div className="problem-grid">
            {[
              { n: '01', icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>, t: s.about.card1title, p: s.about.card1text },
              { n: '02', icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>, t: s.about.card2title, p: s.about.card2text, active: true },
              { n: '03', icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>, t: s.about.card3title, p: s.about.card3text },
            ].map((c, i) => (
              <div className={`problem-card ${c.active ? 'problem-card--active' : ''}`} key={i}>
                <div className="problem-card-top">
                  <span className="problem-num">{c.n}</span>
                  <div className="problem-icon">{c.icon}</div>
                </div>
                <h3>{c.t}</h3>
                <p>{c.p}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="sec">
        <div className="sec-w">
          <span className="sec-badge">{s.features.badge}</span>
          <h2 className="sec-h2">
            <span className="gradient-text">{t('Ауа сапасын')}</span> {t('бақылау')} {t('платформасы')}
          </h2>
          <p className="sec-sub">{t('Ауа сапасын бақылау мен денсаулықты қорғау бойынша толық құралдар жиынтығы')}</p>
          <div className="feature-grid">
            {features.map((f, i) => (
              <div
                className={`feature-card ${activeFeature === i ? 'feature-card--active' : ''}`}
                key={i}
                onMouseEnter={() => setActiveFeature(i)}
              >
                <div className="feature-icon">{f.icon}</div>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TEAM */}
      <section id="team" className="sec sec--alt">
        <div className="sec-w">
          <span className="sec-badge">{s.team.badge}</span>
          <h2 className="sec-h2">
            {t('Жоба')} <span className="gradient-text">{t('тобы')}</span>
          </h2>
          <p className="sec-sub">{s.team.subtitle}</p>
          <div className="team-grid">
            {TEAM.map((m, i) => (
              <div className="team-card" key={i}>
                {m.photo ? (
                  <img className="team-photo" src={m.photo} alt={m.name} />
                ) : (
                  <div className="team-avatar">{m.initials}</div>
                )}
                <h4>{t(m.name)}</h4>
                <span className="team-role">{t(m.role)}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="sec">
        <div className="sec-w">
          <div className="faq-header">
            <div>
              <span className="sec-badge">{t('Сұрақтар')}</span>
              <h2 className="sec-h2 sec-h2--left">
                {t('Жиі қойылатын')} <span className="gradient-text">{t('сұрақтар')}</span>
              </h2>
            </div>
            <p className="faq-hint">
              {t('Төменде жауаптарды табыңыз. Егер таба алмасаңыз, бізге')} <a href="#contact" className="link-accent">{t('хабарласыңыз')}</a>.
            </p>
          </div>
          <div className="faq-list">
            {FAQ_DATA.map((item, i) => {
              const isOpen = openFaq === i
              return (
                <div className={`faq-item ${isOpen ? 'faq-item--open' : ''}`} key={i} onClick={() => setOpenFaq(isOpen ? -1 : i)}>
                  <div className="faq-head">
                    <span className="faq-num">{String(i + 1).padStart(2, '0')}</span>
                    <span className="faq-q">{t(item.q)}</span>
                    <span className="faq-toggle">
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <path d={isOpen ? 'M4 10l4-4 4 4' : 'M4 6l4 4 4-4'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </span>
                  </div>
                  <div className={`faq-body ${isOpen ? 'faq-body--open' : ''}`}>
                    <p>{t(item.a)}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact" className="contact-sec">
        <div className="contact-container">
          <div className="contact-grid">
            <div className="contact-info">
              <span className="sec-badge sec-badge--light">{t('Байланыс')}</span>
              <h2 className="contact-h2">{t('Бізбен')} {t('байланысыңыз')}</h2>
              <p className="contact-desc">{t('Сұрақтарыңыз болса немесе ынтымақтастық ұсыныстарыңыз болса, бізге жазыңыз.')}</p>
              <div className="contact-details">
                <div className="contact-item">
                  <div className="contact-item-icon">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                  </div>
                  <span>{t('Алматы, Қазақстан')}</span>
                </div>
                <div className="contact-item">
                  <div className="contact-item-icon">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z"/></svg>
                  </div>
                  <span>Telegram: @tazaaua</span>
                </div>
              </div>
            </div>
            <div className="contact-form">
              <input type="text" placeholder={t('Аты-жөні')} className="form-input" />
              <textarea placeholder={t('Хабарлама')} className="form-input form-textarea" rows="5" />
              <button className="btn-submit" type="button">
                {t('Жіберу')}
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <div className="cta-section">
        <div className="cta-box">
          <div className="cta-content">
            <h2 className="cta-h2"><em>{s.cta.title}</em>, <strong>{s.cta.subtitle}</strong></h2>
            <Link to="/demo" className="btn-primary btn-primary--lg">
              {s.cta.button}
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </Link>
          </div>
          <div className="cta-qr" onClick={() => setQrOpen(true)}>
            <QRCodeSVG value={`${DEPLOY_URL}/demo`} size={100} level="H" bgColor="transparent" fgColor="#0f172a" />
            <span className="cta-qr-text">{t('QR-кодты сканерлеңіз')}</span>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  )
}
