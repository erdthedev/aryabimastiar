import React, { useEffect, useState } from 'react'

const navItems = [['about', 'About'], ['experience', 'Experience'], ['expertise', 'Expertise'], ['gallery', 'Gallery'], ['achievements', 'Achievements'], ['education', 'Education'], ['contact', 'Contact']]

const INK = '#3b2622', BROWN = '#a8693f', CREAM = '#f7f2e9'
const lines = v => (Array.isArray(v) ? v : String(v || '').split('\n')).map(s => String(s).trim()).filter(Boolean)

function Rich({ text }) {
  return String(text || '').split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith('**') && part.endsWith('**') && part.length > 4 ? <strong key={i}>{part.slice(2, -2)}</strong> : part)
}

function linkFor(value) {
  const v = String(value || '').trim()
  if (/^https?:\/\//i.test(v)) return v
  if (/^www\./i.test(v)) return 'https://' + v
  return ''
}

/* ---------- illustrations ---------- */
function Tart({ x = 0, y = 0, s = 1 }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 14 L56 14 L50 52 Q48 58 42 58 L14 58 Q8 58 6 52 Z" fill={BROWN} stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
    <ellipse cx="28" cy="13" rx="30" ry="8" fill={CREAM} stroke={INK} strokeWidth="1.4" />
    <circle cx="17" cy="11" r="4.2" fill={INK} /><circle cx="29" cy="9" r="4.2" fill="#c9915a" stroke={INK} strokeWidth="1" /><circle cx="40" cy="11" r="4.2" fill="#6d3f2b" />
  </g>
}
function Dome({ x = 0, y = 0, s = 1 }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 52 A34 34 0 0 1 68 52 Z" fill={INK} /><path d="M26 20 L38 -4 L48 20 Z" fill={INK} />
  </g>
}
function Croissant({ x = 0, y = 0, s = 1 }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 58 C4 22 40 -4 84 6 C92 8 90 18 80 26 C62 44 34 56 0 58 Z" fill="#bd7e44" stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
    <path d="M24 52 C26 34 40 18 58 10 M42 54 C44 38 56 26 70 18 M10 54 C12 40 22 26 36 16" fill="none" stroke="#7a4527" strokeWidth="1.3" strokeLinecap="round" />
  </g>
}
function HeroArt() {
  return <svg className="pf-hero-svg" viewBox="0 0 240 110" role="img" aria-label="Illustration of a tart, mousse dome and croissant on a plate">
    <ellipse cx="120" cy="86" rx="108" ry="13" fill="#fbf8f2" stroke="#d6cbbb" strokeWidth="1.4" />
    <ellipse cx="120" cy="84" rx="100" ry="9" fill="#f3ede2" />
    <Tart x={28} y={26} s={0.62} /><Dome x={76} y={30} s={0.8} /><Croissant x={134} y={22} s={0.82} />
    <circle cx="82" cy="88" r="1.2" fill={INK} /><circle cx="126" cy="92" r="1.2" fill={INK} /><circle cx="164" cy="88" r="1.2" fill={INK} />
  </svg>
}
function GalleryArt({ kind }) {
  const c = { viewBox: '0 0 160 90', className: 'pf-frame-svg', 'aria-hidden': true }
  if (kind === 'laminated') return <svg {...c}>
    <path d="M44 52 C44 26 60 14 80 14 C100 14 116 26 116 52 Z" fill="#d9a066" stroke={INK} strokeWidth="1.2" />
    <path d="M30 70 L44 52 L116 52 L130 70 Z" fill="#c78d52" stroke={INK} strokeWidth="1.2" />
    <path d="M36 62 L124 62 M33 66 L127 66" stroke={INK} strokeWidth="1" /><path d="M44 52 L116 52" stroke={INK} strokeWidth="1.2" />
  </svg>
  if (kind === 'tart') return <svg {...c}>
    <path d="M44 38 L116 38 L106 74 Q104 80 98 80 L62 80 Q56 80 54 74 Z" fill={BROWN} stroke={INK} strokeWidth="1.2" />
    <ellipse cx="80" cy="38" rx="37" ry="10" fill={CREAM} stroke={INK} strokeWidth="1.2" />
    <circle cx="66" cy="38" r="4.6" fill={INK} /><circle cx="80" cy="35" r="4.6" fill="#c07a4a" stroke={INK} strokeWidth="1" /><circle cx="94" cy="38" r="4.6" fill="#6d3f2b" />
  </svg>
  if (kind === 'mousse') return <svg {...c}>
    <ellipse cx="80" cy="68" rx="36" ry="6" fill="#efe8dc" /><path d="M58 68 A22 22 0 0 1 102 68 Z" fill={INK} /><path d="M74 38 L81 18 L87 38 Z" fill={INK} />
  </svg>
  if (kind === 'buffet') return <svg {...c}>
    {[[40, '#c9915a'], [72, INK], [104, '#7a4a30']].map(([x, col], i) => <g key={i}>
      <rect x={x} y="44" width="28" height="26" fill="#f3ede2" stroke="#8d7c6b" strokeWidth="1.1" />
      <circle cx={x + 8} cy="38" r="4.6" fill={col} stroke={INK} strokeWidth=".6" />
    </g>)}
  </svg>
  if (kind === 'banquet') return <svg {...c}>
    <rect x="34" y="28" width="92" height="38" fill="#f6f1e8" stroke="#8d7c6b" strokeWidth="1.1" /><path d="M34 40 L126 40 M34 52 L126 52" stroke="#d9cfbf" strokeWidth="1" />
  </svg>
  return <svg {...c}>
    <circle cx="80" cy="46" r="30" fill="#f3ede2" stroke="#d6cbbb" strokeWidth="1.2" /><rect x="62" y="40" width="36" height="12" fill={INK} /><path d="M62 58 Q80 64 98 58" fill="none" stroke={INK} strokeWidth="1.2" />
  </svg>
}

function CopyButton({ value }) {
  const [done, setDone] = useState(false)
  async function copy() {
    try { await navigator.clipboard.writeText(value) } catch { /* clipboard unavailable */ }
    setDone(true); setTimeout(() => setDone(false), 1600)
  }
  return <button type="button" className="pf-copybtn" onClick={copy} aria-label={'Copy ' + value}>{done ? 'Copied' : 'Copy'}</button>
}

export default function Public({ content: c, ready, go }) {
  const [filter, setFilter] = useState('All')
  const [openNote, setOpenNote] = useState(null)
  const [menu, setMenu] = useState(false)

  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') setMenu(false) }
    const onResize = () => { if (window.innerWidth > 900) setMenu(false) }
    window.addEventListener('keydown', onKey); window.addEventListener('resize', onResize)
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('resize', onResize) }
  }, [])

  const { hero, about, experience, expertise, gallery, achievements, education, contact, site } = c
  const jobs = experience.items || [], cards = expertise.items || [], works = gallery.items || []
  const cats = ['All', ...new Set(works.map(w => w.cat).filter(Boolean))]
  const visible = works.map((w, i) => ({ ...w, id: i })).filter(w => filter === 'All' || w.cat === filter)
  const phoneHref = 'tel:' + String(contact.phone || '').replace(/[^+\d]/g, '')
  const linkedin = String(contact.linkedin || '').trim()
  const linkedinLabel = linkedin.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '')
  const channels = contact.channels || []
  const paragraphs = String(about.body || '').split(/\n\s*\n/).map(p => p.trim()).filter(Boolean)

  return <div className={'pf' + (ready ? ' ready' : '')} id="top">
    <header className={'pf-nav' + (menu ? ' open' : '')}>
      <div className="pf-wrap pf-nav-in">
        <a className="pf-brand" href="/" onClick={e => { e.preventDefault(); setMenu(false); go('/') }}>{site.brand}</a>
        <button type="button" className="pf-burger" aria-label={menu ? 'Close menu' : 'Open menu'} aria-expanded={menu} aria-controls="pf-menu" onClick={() => setMenu(m => !m)}><span /><span /><span /></button>
        <nav id="pf-menu" className="pf-links" aria-label="Main">{navItems.map(([id, label]) => <a key={id} href={'#' + id} onClick={() => setMenu(false)}>{label}</a>)}</nav>
      </div>
    </header>

    <main className="pf-wrap">
      <section className="pf-hero">
        <div className="pf-hero-copy">
          {hero.eyebrow && <span className="pf-eyebrow pf-eyebrow-line">{hero.eyebrow}</span>}
          <h1>{hero.name}</h1>
          {hero.role && <p className="pf-role">{hero.role}</p>}
          {hero.lead && <p className="pf-lead">{hero.lead}</p>}
          <div className="pf-actions">
            {hero.primaryButton && <a className="pf-btn pf-btn-dark" href="#contact">{hero.primaryButton}</a>}
            {hero.secondaryButton && <a className="pf-btn pf-btn-light" href="#gallery">{hero.secondaryButton}</a>}
          </div>
          {hero.note && <p className="pf-note">{hero.note}</p>}
        </div>
        <figure className="pf-hero-card">
          <div className="pf-hero-box">
            <div className={'pf-hero-panel' + (hero.photoUrl ? ' has-photo' : '')}>
              {hero.photoUrl ? <img src={hero.photoUrl} alt={hero.name} /> : <>
                <div className="pf-hero-inner">
                  <span className="pf-tiny pf-hero-top">{hero.cardTop}</span>
                  <HeroArt />
                  <div className="pf-hero-text"><em>{hero.cardTitle}</em><small>{hero.cardSub}</small></div>
                </div>
                <span className="pf-tiny pf-hero-foot">{hero.cardFoot}</span>
              </>}
            </div>
            {(hero.cardCaption || hero.cardPlace) && <figcaption><span>{hero.cardCaption}</span><em>{hero.cardPlace}</em></figcaption>}
          </div>
        </figure>
      </section>

      <section className="pf-section pf-split" id="about">
        <div className="pf-side"><span className="pf-eyebrow">{about.label}</span><h2>{about.heading}</h2></div>
        <div className="pf-copy">{paragraphs.map((p, i) => <p key={i}><Rich text={p} /></p>)}</div>
      </section>

      <section className="pf-section" id="experience">
        <span className="pf-eyebrow">{experience.label}</span>
        <h2 className="pf-h2">{experience.heading}</h2>
        <div className="pf-stack pf-stack-lg">{jobs.map((job, i) => {
          const resp = lines(job.responsibilities), contrib = lines(job.contributions), skills = lines(job.skills)
          return <article className="pf-card pf-job" key={i}>
            <div className="pf-job-head"><div><h3>{job.title}</h3><p>{job.company}</p></div>{job.period && <span className="pf-pill">{job.period}</span>}</div>
            <div className={'pf-job-body' + (skills.length ? '' : ' no-skills')}>
              <div>
                {resp.length > 0 && <><h4>Responsibilities</h4><ul>{resp.map((t, k) => <li key={k}>{t}</li>)}</ul></>}
                {contrib.length > 0 && <><h4>Key Contributions</h4><ul>{contrib.map((t, k) => <li key={k}>{t}</li>)}</ul></>}
              </div>
              {skills.length > 0 && <aside className="pf-skills"><h4>Skills Developed</h4><div>{skills.map((s, k) => <span key={k}>{s}</span>)}</div></aside>}
            </div>
          </article>
        })}</div>
      </section>

      <section className="pf-section" id="expertise">
        <span className="pf-eyebrow">{expertise.label}</span>
        <h2 className="pf-h2">{expertise.heading}</h2>
        {expertise.intro && <p className="pf-intro">{expertise.intro}</p>}
        <div className="pf-grid-2">{cards.map((g, i) => <article className="pf-card pf-exp" key={i}>
          <h3>{g.title}</h3>{g.desc && <p>{g.desc}</p>}<ul>{lines(g.points).map((t, k) => <li key={k}>{t}</li>)}</ul>
        </article>)}</div>
      </section>

      <section className="pf-section" id="gallery">
        <div className="pf-gallery-head">
          <div><span className="pf-eyebrow">{gallery.label}</span><h2 className="pf-h2">{gallery.heading}</h2>{gallery.intro && <p className="pf-intro">{gallery.intro}</p>}</div>
          {cats.length > 2 && <div className="pf-filters" role="group" aria-label="Filter gallery">{cats.map(f => <button key={f} type="button" className={filter === f ? 'active' : ''} aria-pressed={filter === f} onClick={() => setFilter(f)}>{f}</button>)}</div>}
        </div>
        {gallery.note && <p className="pf-gallery-note"><strong>Gallery Note:</strong> {gallery.note}</p>}
        <div className="pf-grid-3">{visible.map(item => <article className="pf-card pf-work" key={item.id}>
          <div className="pf-work-media"><div className={'pf-frame' + (item.image ? ' has-photo' : '')}>
            {item.image ? <img src={item.image} alt={item.title} loading="lazy" /> : <><em>{item.frame}</em><GalleryArt kind={item.art} /><span className="pf-tiny">Illustrative frame · Swap with real photo</span></>}
          </div></div>
          <div className="pf-work-body">
            {item.cat && <small>{item.cat}</small>}<h3>{item.title}</h3>{item.desc && <p>{item.desc}</p>}
            {!item.image && openNote === item.id && <p className="pf-swap">To replace this frame with a real photo, open the admin dashboard (<code>/admin</code>) → Galeri, and add the photo to this work.</p>}
            {!item.image && <button type="button" className="pf-btn pf-btn-soft" aria-expanded={openNote === item.id} onClick={() => setOpenNote(openNote === item.id ? null : item.id)}>View Notes &amp; Photo Swap Info</button>}
          </div>
        </article>)}</div>
      </section>

      <section className="pf-section pf-split" id="achievements">
        <div className="pf-side"><span className="pf-eyebrow">{achievements.label}</span><h2>{achievements.heading}</h2></div>
        <div className="pf-stack">{(achievements.items || []).map((a, i) => <article className="pf-card pf-ach" key={i}>{a.tag && <small>{a.tag}</small>}<h3>{a.title}</h3>{a.desc && <p>{a.desc}</p>}</article>)}</div>
      </section>

      <section className="pf-section pf-split" id="education">
        <div className="pf-side"><span className="pf-eyebrow">{education.label}</span><h2>{education.heading}</h2></div>
        <div className="pf-stack">{(education.items || []).map((a, i) => <article className="pf-card pf-ach" key={i}>{a.tag && <small>{a.tag}</small>}<h3>{a.title}</h3>{a.desc && <p>{a.desc}</p>}</article>)}</div>
      </section>

      <section className="pf-section pf-split pf-contact" id="contact">
        <div className="pf-side"><span className="pf-eyebrow">{contact.label}</span><h2>{contact.heading}</h2>
          {contact.intro && <p>{contact.intro}</p>}
          {contact.email && contact.button && <a className="pf-btn pf-btn-dark" href={'mailto:' + contact.email}>{contact.button}</a>}</div>
        <div className="pf-stack">
          <div className="pf-card pf-rows">
            {contact.email && <div className="pf-row"><div><small>Email</small><a href={'mailto:' + contact.email}>{contact.email}</a></div><CopyButton value={contact.email} /></div>}
            {contact.phone && <div className="pf-row"><div><small>Phone</small><a href={phoneHref}>{contact.phone}</a></div><CopyButton value={contact.phone} /></div>}
            {contact.location && <div className="pf-row"><div><small>Location</small><span className="pf-plain">{contact.location}</span></div><CopyButton value={contact.location} /></div>}
            {linkedin && <div className="pf-row"><div><small>LinkedIn</small><a href={linkedin} target="_blank" rel="noreferrer">{linkedinLabel} <span>↗</span></a></div><CopyButton value={linkedin} /></div>}
          </div>
          {contact.channelsTitle && channels.length > 0 && <div className="pf-channels"><h4>{contact.channelsTitle}</h4>
            <div>{channels.map((ch, i) => { const href = linkFor(ch.value); return <div key={i}><span>{ch.name}</span>
              {ch.value ? (href ? <a href={href} target="_blank" rel="noreferrer">{ch.value.replace(/^https?:\/\/(www\.)?/i, '')}</a> : <b>{ch.value}</b>) : <em>To be added</em>}</div> })}</div></div>}
        </div>
      </section>
    </main>

    <footer className="pf-footer"><div className="pf-wrap">
      <div className="pf-footer-row"><strong>{site.footerName}</strong><span>© {new Date().getFullYear()} {site.footerRights}</span></div>
    </div></footer>
  </div>
}
