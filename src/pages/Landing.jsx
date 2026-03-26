import { useState } from 'react'
import { Link } from 'react-router-dom'
import { QRCodeSVG } from 'qrcode.react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import Pill from '../components/Pill'
import WavyUnderline from '../components/WavyUnderline'
import YellowPlus from '../components/YellowPlus'
import { useStrings, useT } from '../LangContext'
import './Landing.css'

const ALMATY_IMG = 'https://kazpravda.kz/media/news/2024/03/04/%D0%B0%D0%BB%D0%BC%D0%B0%D1%82%D1%8B.jpg'

const TEAM = [
  { name: 'Мүше 1', role: 'Әзірлеуші', initials: 'М1' },
  { name: 'Мүше 2', role: 'Әзірлеуші', initials: 'М2' },
  { name: 'Мүше 3', role: 'Әзірлеуші', initials: 'М3' },
  { name: 'Мүше 4', role: 'Әзірлеуші', initials: 'М4' },
  { name: 'Мүше 5', role: 'Әзірлеуші', initials: 'М5' },
  { name: 'Мүше 6', role: 'Әзірлеуші', initials: 'М6' },
]

const FAQ_DATA = [
  { q: 'TazaAua деген не?', a: 'TazaAua — Алматы қаласының ауа сапасын нақты уақыт режимінде бақылауға арналған цифрлық платформа. Ашық деректер көздерін пайдаланып, AQI, PM2.5, PM10 көрсеткіштерін көрсетеді.' },
  { q: 'Деректер қайдан алынады?', a: 'Платформа Open-Meteo Air Quality API-ін пайдаланады. Бұл дүниежүзілік мониторинг деректерін жинайтын ашық және тегін дерек көзі.' },
  { q: 'AQI деген не?', a: 'AQI (Air Quality Index) — ауа сапасының индексі. 0-50 аралығы жақсы, 51-100 қанағаттанарлық, 101-150 сезімтал топтарға зиянды, 150+ зиянды деп есептеледі.' },
  { q: 'PM2.5 және PM10 айырмашылығы қандай?', a: 'PM2.5 — диаметрі 2.5 микрометрден кіші ұсақ бөлшектер, өкпеге терең еніп кетеді. PM10 — диаметрі 10 микрометрге дейінгі ірі бөлшектер. Екеуі де денсаулыққа зиянды.' },
]

const DEPLOY_URL = import.meta.env.VITE_DEPLOY_URL || 'https://tazaaua.vercel.app'

export default function Landing() {
  const s = useStrings()
  const t = useT()
  const [activeFeature, setActiveFeature] = useState(1)
  const [openFaq, setOpenFaq] = useState(1)
  const [qrOpen, setQrOpen] = useState(false)

  const features = [
    { icon: <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v4m0 12v4M2 12h4m12 0h4" /><circle cx="12" cy="12" r="6" /></svg>, title: s.features.f1title, text: s.features.f1text },
    { icon: <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l5.447 2.724A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" /></svg>, title: s.features.f2title, text: s.features.f2text },
    { icon: <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>, title: s.features.f3title, text: s.features.f3text },
    { icon: <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>, title: s.features.f4title, text: s.features.f4text },
  ]

  return (
    <div className="page">

      {/* QR MODAL */}
      {qrOpen && (
        <div className="qr-overlay" onClick={() => setQrOpen(false)}>
          <div className="qr-modal" onClick={(e) => e.stopPropagation()}>
            <QRCodeSVG value={`${DEPLOY_URL}/demo`} size={280} level="H" bgColor="transparent" />
            <span className="qr-modal-lbl">{t('Телефонмен сканерлеңіз')}</span>
            <span className="qr-modal-url">{DEPLOY_URL}</span>
          </div>
        </div>
      )}

      {/* HERO */}
      <div className="hero-outer">
        <div className="hero-box">
          <Navbar inside />
          <div className="hero-grid">
            <div className="hero-col-left">
              <div className="hero-card-text">
                <h1 className="hero-h1">
                  <WavyUnderline>{s.hero.titleStart}</WavyUnderline>
                  <YellowPlus size="0.45em" />
                  <br />{s.hero.titleHighlight}
                </h1>
                <p className="hero-desc">{s.hero.subtitle}</p>
                <div className="hero-btns">
                  <Link to="/demo" className="btn-dark">{s.hero.ctaPrimary}<span className="btn-circle-arrow"><svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg></span></Link>
                  <a href="#about" className="btn-ghost">{s.hero.ctaSecondary}</a>
                </div>
              </div>
              <div className="hero-stats">
                <div className="hstat hstat--blue"><span className="hstat-val">PM2.5<YellowPlus size="0.55em" /></span><span className="hstat-lbl">{s.hero.stat1label}</span></div>
                <div className="hstat"><span className="hstat-val">PM10<YellowPlus size="0.55em" /></span><span className="hstat-lbl">{s.hero.stat2label}</span></div>
                <div className="hstat"><span className="hstat-val">AQI<YellowPlus size="0.55em" /></span><span className="hstat-lbl">{s.hero.stat3label}</span></div>
              </div>
            </div>
            <div className="hero-col-right">
              <div className="hero-photo-split">
                <div className="hero-photo hero-photo--left" style={{ backgroundImage: `url(${ALMATY_IMG})` }} />
                <div className="hero-photo hero-photo--right" style={{ backgroundImage: `url(${ALMATY_IMG})` }} />
              </div>
              <div className="hero-pills">
                <span className="hero-pill">{t('Нақты уақыт')}</span>
                <span className="hero-pill hero-pill--blue">{t('Алматы')} <span className="pill-star">&#10022;</span> {t('Ауа мониторингі')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* FEATURES */}
      <section id="about" className="sec">
        <div className="sec-w">
          <Pill>{s.features.badge}</Pill>
          <h2 className="sec-h2"><span className="text-blue">{t('Ауа сапасын')}</span> {t('бақылау')} <WavyUnderline><span className="text-blue">{t('платформасы')}</span></WavyUnderline><YellowPlus /></h2>
          <p className="sec-sub">{t('Ауа сапасын бақылау мен денсаулықты қорғау бойынша толық құралдар жиынтығы')}</p>
          <div className="cards-4">
            {features.map((f, i) => (
              <div className={`card-f ${activeFeature === i ? 'card-f--blue' : ''}`} key={i} onMouseEnter={() => setActiveFeature(i)}>
                <div className="card-f-icon">{f.icon}</div>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section id="features" className="sec sec--white">
        <div className="sec-w">
          <Pill>{s.about.badge}</Pill>
          <h2 className="sec-h2">{t('Алматыдағы ауа')} <WavyUnderline><span className="text-blue">{t('ластануы')}</span></WavyUnderline><YellowPlus /></h2>
          <p className="sec-sub">{s.about.title}</p>
          <div className="cards-3">
            {[
              { n: '/01', t: s.about.card1title, p: s.about.card1text },
              { n: '/02', t: s.about.card2title, p: s.about.card2text, active: true },
              { n: '/03', t: s.about.card3title, p: s.about.card3text },
            ].map((c, i) => (
              <div className={`card-a ${c.active ? 'card-a--blue' : ''}`} key={i}>
                <span className="card-a-num">{c.n}</span><h3>{c.t}</h3><p>{c.p}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TEAM */}
      <section id="team" className="sec">
        <div className="sec-w">
          <Pill>{s.team.badge}</Pill>
          <h2 className="sec-h2">{t('Жоба')} <WavyUnderline><span className="text-blue">{t('тобы')}</span></WavyUnderline><YellowPlus /></h2>
          <p className="sec-sub">{s.team.subtitle}</p>
          <div className="team-grid">
            {TEAM.map((m, i) => (
              <div className="card-t" key={i}>
                <div className="card-t-avatar">{m.initials}</div>
                <h4>{t(m.name)}</h4>
                <span className="card-t-role">{t(m.role)}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="sec sec--white">
        <div className="sec-w">
          <div className="faq-top">
            <div className="faq-top-left">
              <Pill>{t('Сұрақтар')}</Pill>
              <h2 className="sec-h2 sec-h2--left">{t('Жиі қойылатын')} <WavyUnderline><span className="text-blue">{t('сұрақтар')}</span></WavyUnderline><YellowPlus /></h2>
            </div>
            <p className="faq-top-right">{t('Төменде жауаптарды табыңыз. Егер таба алмасаңыз, бізге')} <a href="#contact" className="link-u">{t('хабарласыңыз')}</a>.</p>
          </div>
          <div className="faq-list">
            {FAQ_DATA.map((item, i) => {
              const isOpen = openFaq === i
              return (
                <div className={`faq-i ${isOpen ? 'faq-i--open' : ''}`} key={i} onClick={() => setOpenFaq(isOpen ? -1 : i)}>
                  <div className="faq-i-head">
                    <span className="faq-i-num">/{String(i + 1).padStart(2, '0')}</span>
                    <span className="faq-i-q">{t(item.q)}</span>
                    <span className="faq-i-arrow"><svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d={isOpen ? 'M4 10l4-4 4 4' : 'M4 6l4 4 4-4'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg></span>
                  </div>
                  {isOpen && <div className="faq-i-body"><p>{t(item.a)}</p></div>}
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact" className="contact-sec">
        <div className="contact-wrap">
          <div className="contact-row">
            <div className="contact-info">
              <Pill>{t('Байланыс')}</Pill>
              <h2 className="contact-h2">{t('Бізбен')} <WavyUnderline>{t('байланысыңыз')}</WavyUnderline><YellowPlus /></h2>
              <p className="contact-desc">{t('Сұрақтарыңыз болса немесе ынтымақтастық ұсыныстарыңыз болса, бізге жазыңыз.')}</p>
              <div className="contact-details">
                <div className="contact-detail">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                  <span>{t('Алматы, Қазақстан')}</span>
                </div>
                <div className="contact-detail">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z"/></svg>
                  <span>Telegram: @tazaaua</span>
                </div>
              </div>
            </div>
            <div className="contact-form">
              <div className="cf-row">
                <input type="text" placeholder={t('Аты-жөні')} className="cf-input" />
              </div>
              <textarea placeholder={t('Хабарлама')} className="cf-input cf-textarea" rows="5" />
              <button className="btn-dark cf-submit" type="button">{t('Жіберу')}<span className="btn-circle-arrow"><svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg></span></button>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <div className="cta-outer">
        <div className="cta-box">
          <div className="cta-left">
            <h2 className="cta-h2"><em>{s.cta.title}</em>, <strong>{s.cta.subtitle}</strong></h2>
            <Link to="/demo" className="btn-dark">{s.cta.button}<span className="btn-circle-arrow"><svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg></span></Link>
          </div>
          <div className="cta-qr-card" onClick={() => setQrOpen(true)} style={{ cursor: 'pointer' }}>
            <QRCodeSVG value={`${DEPLOY_URL}/demo`} size={120} level="H" bgColor="transparent" />
            <span className="cta-qr-lbl">{t('QR-кодты сканерлеңіз')}</span>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  )
}
