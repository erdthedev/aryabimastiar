import React, { useEffect, useState } from 'react'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://jkbvtmoyohmtumyeabgm.supabase.co'
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
const supabase = supabaseKey ? createClient(supabaseUrl, supabaseKey) : null

const sections = {
  experiences: { label: 'Pengalaman', singular: 'Pengalaman', fields: [
    ['position','Posisi','text',true],['company','Perusahaan','text',true],['location','Lokasi','text'],['employment_type','Tipe pekerjaan','text'],['start_date','Mulai','date'],['end_date','Selesai','date'],['is_current','Masih bekerja','checkbox'],['description','Deskripsi','textarea'],['sort_order','Urutan','number'],['is_published','Tampilkan di website','checkbox']
  ]},
  education: { label: 'Pendidikan', singular: 'Pendidikan', fields: [
    ['institution','Institusi','text',true],['qualification','Jenjang / gelar','text'],['field_of_study','Bidang studi','text'],['start_date','Mulai','date'],['end_date','Selesai','date'],['description','Deskripsi','textarea'],['sort_order','Urutan','number'],['is_published','Tampilkan di website','checkbox']
  ]},
  skills: { label: 'Keahlian', singular: 'Keahlian', fields: [
    ['name','Nama keahlian','text',true],['category','Kategori','text'],['proficiency','Tingkat / keterangan','text'],['sort_order','Urutan','number'],['is_published','Tampilkan di website','checkbox']
  ]},
  gallery_items: { label: 'Galeri pastry', singular: 'Karya', fields: [
    ['title','Nama karya','text',true],['description','Deskripsi','textarea'],['category','Kategori','text'],['image_url','URL gambar','text',true],['sort_order','Urutan','number'],['is_featured','Karya unggulan','checkbox'],['is_published','Tampilkan di website','checkbox']
  ]},
  certifications: { label: 'Sertifikasi', singular: 'Sertifikasi', fields: [
    ['title','Nama sertifikat','text',true],['issuer','Penerbit','text'],['issued_at','Tanggal terbit','date'],['credential_url','URL kredensial','text'],['description','Deskripsi','textarea'],['sort_order','Urutan','number'],['is_published','Tampilkan di website','checkbox']
  ]}
}

const emptyProfile = {full_name:'Arya Bimastiar',role_title:'Commis Pastry',tagline:'',biography:'',location:'',email:'',phone:'',linkedin_url:'https://www.linkedin.com/in/arya-bimastiar-a1b428297/',instagram_url:'',portrait_url:''}
const blank = (fields) => Object.fromEntries(fields.map(([key,,type]) => [key, type === 'checkbox' ? true : type === 'number' ? 0 : '']))

function App() {
  const [profile,setProfile] = useState(emptyProfile)
  const [data,setData] = useState({})
  const [loading,setLoading] = useState(true)
  const [session,setSession] = useState(null)
  const [isAdmin,setIsAdmin] = useState(false)
  const [route,setRoute] = useState(location.pathname)
  const [active,setActive] = useState('experiences')
  const [editing,setEditing] = useState(null)
  const [form,setForm] = useState({})
  const [login,setLogin] = useState({email:'',password:''})
  const [busy,setBusy] = useState(false)
  const [notice,setNotice] = useState('')

  useEffect(() => {
    if (!supabase) { setLoading(false); return }
    supabase.auth.getSession().then(({data}) => setSession(data.session))
    const {data:listener} = supabase.auth.onAuthStateChange((_event,next) => setSession(next))
    const onPop = () => setRoute(location.pathname)
    window.addEventListener('popstate',onPop)
    return () => { listener.subscription.unsubscribe(); window.removeEventListener('popstate',onPop) }
  },[])

  useEffect(() => { loadPublic() },[])
  useEffect(() => {
    let live = true
    async function check() {
      if (!session?.user) { setIsAdmin(false); return }
      const {data,error} = await supabase.from('admin_users').select('user_id').eq('user_id',session.user.id).maybeSingle()
      if (live) setIsAdmin(!error && !!data)
    }
    check()
    return () => { live = false }
  },[session])

  async function loadPublic() {
    if (!supabase) { setLoading(false); return }
    setLoading(true)
    const names = Object.keys(sections)
    const [p,...results] = await Promise.all([
      supabase.from('site_profile').select('*').limit(1).maybeSingle(),
      ...names.map(name => supabase.from(name).select('*').eq('is_published',true).order('sort_order').order('created_at',{ascending:false}))
    ])
    if (p.data) setProfile(p.data)
    const next = {}
    names.forEach((name,i) => { next[name] = results[i].data || [] })
    setData(next); setLoading(false)
  }

  async function loadAdmin() {
    const names = Object.keys(sections)
    const results = await Promise.all(names.map(name => supabase.from(name).select('*').order('sort_order').order('created_at',{ascending:false})))
    const next = {}
    names.forEach((name,i) => { next[name] = results[i].data || [] })
    setData(next)
    const {data:p} = await supabase.from('site_profile').select('*').limit(1).maybeSingle()
    if (p) setProfile(p)
  }

  function go(path) {
    history.pushState({},'',path); setRoute(path); window.scrollTo(0,0)
  }

  async function signIn(e) {
    e.preventDefault(); setBusy(true); setNotice('')
    const {error} = await supabase.auth.signInWithPassword(login)
    setBusy(false)
    if (error) setNotice(error.message)
  }
  async function signOut() { await supabase.auth.signOut(); go('/') }

  function startNew() { setEditing('new'); setForm(blank(sections[active].fields)) }
  function startEdit(item) { setEditing(item.id); setForm({...item}) }
  async function saveItem(e) {
    e.preventDefault(); setBusy(true); setNotice('')
    const payload = {...form}; delete payload.id; delete payload.created_at; delete payload.updated_at
    const query = editing === 'new'
      ? supabase.from(active).insert(payload)
      : supabase.from(active).update(payload).eq('id',editing)
    const {error} = await query
    setBusy(false)
    if (error) { setNotice(error.message); return }
    setEditing(null); setNotice('Perubahan berhasil disimpan.'); await loadAdmin()
  }
  async function deleteItem(id) {
    if (!confirm('Hapus item ini secara permanen?')) return
    const {error} = await supabase.from(active).delete().eq('id',id)
    if (error) setNotice(error.message); else { setNotice('Item berhasil dihapus.'); await loadAdmin() }
  }
  async function saveProfile(e) {
    e.preventDefault(); setBusy(true)
    const {error} = await supabase.from('site_profile').update({...profile,updated_at:new Date().toISOString()}).eq('id','00000000-0000-0000-0000-000000000001')
    setBusy(false); setNotice(error ? error.message : 'Profil berhasil diperbarui.')
  }
  async function uploadImage(file, onDone) {
    if (!file) return
    const ext = file.name.split('.').pop()
    const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`
    const {error} = await supabase.storage.from('portfolio-media').upload(path,file,{upsert:false,contentType:file.type})
    if (error) { setNotice(error.message); return }
    const {data} = supabase.storage.from('portfolio-media').getPublicUrl(path)
    onDone(data.publicUrl)
  }

  if (!supabase) return <div className="setup"><div className="setup-card"><span className="eyebrow">ARYA BIMASTIAR / PORTFOLIO</span><h1>Connect your Supabase project.</h1><p>Tambahkan <code>VITE_SUPABASE_PUBLISHABLE_KEY</code> di Environment Variables Vercel, lalu deploy ulang.</p><p>Project URL sudah disiapkan di konfigurasi aplikasi.</p></div></div>
  if (route === '/admin' || route.startsWith('/admin/')) {
    if (!session) return <main className="login-wrap"><div className="login-card"><a className="back-link" href="/" onClick={e=>{e.preventDefault();go('/')}}>← Kembali ke website</a><span className="eyebrow">PRIVATE AREA</span><h1>Admin sign in</h1><p>Masuk untuk mengelola konten portfolio.</p><form onSubmit={signIn} className="stack"><label>Email<input type="email" required value={login.email} onChange={e=>setLogin({...login,email:e.target.value})}/></label><label>Password<input type="password" required value={login.password} onChange={e=>setLogin({...login,password:e.target.value})}/></label><button className="button dark" disabled={busy}>{busy?'Memproses…':'Masuk ke dashboard'}</button></form>{notice && <p className="notice">{notice}</p>}</div></main>
    if (!isAdmin) return <main className="login-wrap"><div className="login-card"><span className="eyebrow">ACCESS RESTRICTED</span><h1>Akun belum terdaftar.</h1><p>Akun berhasil login, tetapi belum diberi akses admin untuk portfolio ini. Tambahkan user ID ke tabel <code>admin_users</code> di Supabase.</p><button className="button dark" onClick={signOut}>Keluar</button></div></main>
    return <Admin profile={profile} setProfile={setProfile} data={data} active={active} setActive={setActive} editing={editing} setEditing={setEditing} form={form} setForm={setForm} notice={notice} setNotice={setNotice} busy={busy} setBusy={setBusy} loadAdmin={loadAdmin} saveItem={saveItem} deleteItem={deleteItem} startNew={startNew} startEdit={startEdit} saveProfile={saveProfile} uploadImage={uploadImage} signOut={signOut}/>
  }

  return <Public profile={profile} data={data} go={go}/>
}

const navItems = [['about','About'],['experience','Experience'],['expertise','Expertise'],['gallery','Gallery'],['achievements','Achievements'],['education','Education'],['contact','Contact']]

const experiences = [
  { title:'Commis pastry', company:'Sheraton Abu Dhabi Hotel & Resort · Abu Dhabi, United Arab Emirates', period:'June 2025 – Present',
    responsibilities:['Assist the Pastry Chef in daily production for buffet, à la carte, and banquet desserts.','Prepare laminated doughs, tart bases, mousses, and decorative garnishes with consistent quality.','Support mise en place for breakfast and lunch service.','Maintain high standards of hygiene and food safety according to HACCP.','Ensure proper storage and labeling of ingredients and finished products.'],
    contributions:['Worked efficiently under pressure in a fast-paced, high-volume hotel kitchen across varied service formats.','Collaborated with the pastry team to develop new plated dessert ideas while keeping station prep organized and food-safe.'],
    skills:['Laminated Doughs','Tart Bases','Mousses','Decorative Garnishes','Plated Desserts','HACCP Compliance','Storage & Labeling','High-Volume Pace'] },
  { title:'Commis III', company:'Swiss-Belhotel International · Makassar, South Sulawesi, Indonesia', period:'September 2023 – March 2024',
    responsibilities:['Assisted in daily pastry and bakery production for hotel buffet service and events.'],
    contributions:['Supported daily buffet and event pastry output while building foundational kitchen habits and reliability.'],
    skills:['Basic Pastry Techniques','Buffet & Event Prep','Decoration','Kitchen Organization'] }
]

const expertise = [
  { title:'Pastry & Bakery Craft', desc:'Hands-on preparation of foundational pastry components and desserts with attention to texture, finish, and consistency.', items:['Laminated doughs','Tart bases','Mousses','Decorative garnishes & basic decoration','Plated desserts & French dessert enthusiasm'] },
  { title:'Food Preparation & Kitchen Operations', desc:'Structured daily station preparation and service execution across multi-outlet hotel operations.', items:['Mise en place for breakfast and lunch','Production for buffet, à la carte, banquet, and events','Working efficiently under pressure in fast-paced, high-volume kitchens','Proper storage and labeling of ingredients and finished products','Kitchen organization'] },
  { title:'Food Safety & Hygiene', desc:'Consistent adherence to food safety protocols from raw ingredient handling through finished dessert presentation.', items:['High standards of hygiene and food safety according to HACCP','Proper ingredient and finished-product storage & labeling'] },
  { title:'Teamwork & Culinary Breadth', desc:'Collaborative kitchen attitude alongside broader culinary exposure listed on Arya’s profile.', items:['Assisting the Pastry Chef and collaborating on new plated dessert ideas','Culinary Arts','Exposure to Asian Cuisine and American Cuisine'] }
]

const galleryFilters = ['All','Laminated & Tart','Mousses & Plated','Banquet & Buffet']
const galleryDefaults = [
  { id:'g1', cat:'Laminated & Tart', frame:'Laminated Layers & Fold', art:'laminated', title:'Laminated Dough Production', desc:'Prepared laminated doughs with consistent quality for daily pastry and bakery output.' },
  { id:'g2', cat:'Laminated & Tart', frame:'Crisp Tart Shells & Filling', art:'tart', title:'Tart Bases & Pastry Shells', desc:'Structured tart bases prepared for hotel dessert service with uniform bake and finish.' },
  { id:'g3', cat:'Mousses & Plated', frame:'Mousses & Decorative Garnishes', art:'mousse', title:'Mousses & Decorative Garnishes', desc:'Smooth mousses paired with clean decorative garnishes and refined finishing details.' },
  { id:'g4', cat:'Mousses & Plated', frame:'Plated Dessert & French Inspiration', art:'plated', title:'Plated Dessert Concepts', desc:'Team collaboration to develop new plated dessert ideas aligned with French dessert enthusiasm.' },
  { id:'g5', cat:'Banquet & Buffet', frame:'Buffet & Breakfast/Lunch Prep', art:'buffet', title:'Buffet & Daily Mise En Place', desc:'Daily mise en place for breakfast and lunch alongside buffet pastry and bakery execution.' },
  { id:'g6', cat:'Banquet & Buffet', frame:'Banquet & Event Consistency', art:'banquet', title:'Banquet & À La Carte Service', desc:'Consistent dessert execution across banquets, events, and à la carte service under pressure.' }
]

const INK = '#3b2622', TAN = '#b9783f', BROWN = '#a8693f', CREAM = '#f7f2e9'

function Tart({x=0,y=0,s=1}) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 14 L56 14 L50 52 Q48 58 42 58 L14 58 Q8 58 6 52 Z" fill={BROWN} stroke={INK} strokeWidth="1.4" strokeLinejoin="round"/>
    <ellipse cx="28" cy="13" rx="30" ry="8" fill={CREAM} stroke={INK} strokeWidth="1.4"/>
    <circle cx="17" cy="11" r="4.2" fill={INK}/><circle cx="29" cy="9" r="4.2" fill="#c9915a" stroke={INK} strokeWidth="1"/><circle cx="40" cy="11" r="4.2" fill="#6d3f2b"/>
  </g>
}
function Dome({x=0,y=0,s=1}) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 52 A34 34 0 0 1 68 52 Z" fill={INK}/>
    <path d="M26 20 L38 -4 L48 20 Z" fill={INK}/>
  </g>
}
function Croissant({x=0,y=0,s=1}) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 58 C4 22 40 -4 84 6 C92 8 90 18 80 26 C62 44 34 56 0 58 Z" fill="#bd7e44" stroke={INK} strokeWidth="1.4" strokeLinejoin="round"/>
    <path d="M24 52 C26 34 40 18 58 10 M42 54 C44 38 56 26 70 18 M10 54 C12 40 22 26 36 16" fill="none" stroke="#7a4527" strokeWidth="1.3" strokeLinecap="round"/>
  </g>
}

function HeroArt() {
  return <svg className="pf-hero-svg" viewBox="0 0 240 110" role="img" aria-label="Illustration of a tart, mousse dome and croissant on a plate">
    <ellipse cx="120" cy="86" rx="108" ry="13" fill="#fbf8f2" stroke="#d6cbbb" strokeWidth="1.4"/>
    <ellipse cx="120" cy="84" rx="100" ry="9" fill="#f3ede2"/>
    <Tart x={28} y={26} s={0.62}/>
    <Dome x={76} y={30} s={0.8}/>
    <Croissant x={134} y={22} s={0.82}/>
    <circle cx="82" cy="88" r="1.2" fill={INK}/><circle cx="126" cy="92" r="1.2" fill={INK}/><circle cx="164" cy="88" r="1.2" fill={INK}/>
  </svg>
}

function GalleryArt({kind}) {
  const common = {viewBox:'0 0 160 90', className:'pf-frame-svg', 'aria-hidden':true}
  if (kind === 'laminated') return <svg {...common}>
    <path d="M44 52 C44 26 60 14 80 14 C100 14 116 26 116 52 Z" fill="#d9a066" stroke={INK} strokeWidth="1.2"/>
    <path d="M30 70 L44 52 L116 52 L130 70 Z" fill="#c78d52" stroke={INK} strokeWidth="1.2"/>
    <path d="M36 62 L124 62 M33 66 L127 66" stroke={INK} strokeWidth="1"/>
    <path d="M44 52 L116 52" stroke={INK} strokeWidth="1.2"/>
  </svg>
  if (kind === 'tart') return <svg {...common}>
    <path d="M44 38 L116 38 L106 74 Q104 80 98 80 L62 80 Q56 80 54 74 Z" fill={BROWN} stroke={INK} strokeWidth="1.2"/>
    <ellipse cx="80" cy="38" rx="37" ry="10" fill={CREAM} stroke={INK} strokeWidth="1.2"/>
    <circle cx="66" cy="38" r="4.6" fill={INK}/><circle cx="80" cy="35" r="4.6" fill="#c07a4a" stroke={INK} strokeWidth="1"/><circle cx="94" cy="38" r="4.6" fill="#6d3f2b"/>
  </svg>
  if (kind === 'mousse') return <svg {...common}>
    <ellipse cx="80" cy="68" rx="36" ry="6" fill="#efe8dc"/>
    <path d="M58 68 A22 22 0 0 1 102 68 Z" fill={INK}/>
    <path d="M74 38 L81 18 L87 38 Z" fill={INK}/>
  </svg>
  if (kind === 'plated') return <svg {...common}>
    <circle cx="80" cy="46" r="30" fill="#f3ede2" stroke="#d6cbbb" strokeWidth="1.2"/>
    <rect x="62" y="40" width="36" height="12" fill={INK}/>
    <path d="M62 58 Q80 64 98 58" fill="none" stroke={INK} strokeWidth="1.2"/>
  </svg>
  if (kind === 'buffet') return <svg {...common}>
    {[[40,'#c9915a'],[72,INK],[104,'#7a4a30']].map(([x,c],i)=><g key={i}>
      <rect x={x} y="44" width="28" height="26" fill="#f3ede2" stroke="#8d7c6b" strokeWidth="1.1"/>
      <circle cx={x+8} cy="38" r="4.6" fill={c} stroke={INK} strokeWidth=".6"/>
    </g>)}
  </svg>
  return <svg {...common}>
    <rect x="34" y="28" width="92" height="38" fill="#f6f1e8" stroke="#8d7c6b" strokeWidth="1.1"/>
    <path d="M34 40 L126 40 M34 52 L126 52" stroke="#d9cfbf" strokeWidth="1"/>
  </svg>
}

function CopyButton({value}) {
  const [done,setDone] = useState(false)
  async function copy() {
    try { await navigator.clipboard.writeText(value) } catch { /* clipboard unavailable */ }
    setDone(true); setTimeout(()=>setDone(false),1600)
  }
  return <button type="button" className="pf-copybtn" onClick={copy}>{done ? 'Copied' : 'Copy'}</button>
}

function Public({profile,data,go}) {
  const [filter,setFilter] = useState('All')
  const [openNote,setOpenNote] = useState(null)
  const email = profile.email || 'aryanandasptra@gmail.com'
  const linkedin = profile.linkedin_url || 'https://www.linkedin.com/in/arya-bimastiar-a1b428297'
  const linkedinLabel = linkedin.replace(/^https?:\/\/(www\.)?/,'').replace(/\/$/,'')
  const dbGallery = (data.gallery_items || []).map(item => ({id:item.id,cat:item.category||'Pastry Work',title:item.title,desc:item.description,image:item.image_url}))
  const gallery = dbGallery.length ? dbGallery : galleryDefaults
  const filters = dbGallery.length ? ['All',...new Set(dbGallery.map(i=>i.cat))] : galleryFilters
  const visible = gallery.filter(item => filter==='All' || item.cat===filter)
  const channels = [['Phone',profile.phone],['Instagram',profile.instagram_url],['YouTube',''],['Twitter / X','']]

  return <div className="pf" id="top">
    <header className="pf-nav"><div className="pf-wrap pf-nav-in">
      <a className="pf-brand" href="/" onClick={e=>{e.preventDefault();go('/')}}>Arya Bimastiar</a>
      <nav>{navItems.map(([id,label])=><a key={id} href={'#'+id}>{label}</a>)}</nav>
    </div></header>

    <main className="pf-wrap">
      <section className="pf-hero">
        <div className="pf-hero-copy">
          <span className="pf-eyebrow pf-eyebrow-line">Commis Pastry · Abu Dhabi, UAE</span>
          <h1>Arya Bimastiar</h1>
          <p className="pf-role">Commis Pastry at Sheraton Abu Dhabi Hotel &amp; Resort</p>
          <p className="pf-lead">Focused on consistent execution in laminated doughs, tart bases, mousses, decorative garnishes, and plated desserts across high-volume hotel kitchens—grounded in HACCP discipline, careful mise en place, and a genuine appreciation for French desserts.</p>
          <div className="pf-actions"><a className="pf-btn pf-btn-dark" href="#contact">Get in Touch</a><a className="pf-btn pf-btn-light" href="#gallery">Explore Pastry Gallery</a></div>
          <p className="pf-note">French Dessert enthusiast · Buffet, À La Carte &amp; Banquet Pastry Production</p>
        </div>
        <figure className="pf-hero-card">
          <div className="pf-hero-panel">
            <div className="pf-hero-inner">
              <span className="pf-tiny">Pastry &amp; Bakery Atelier Study</span>
              <HeroArt/>
              <div className="pf-hero-text"><em>Precision in Layer, Texture &amp; Finish</em><small>Laminated Doughs · Tart Bases · Mousses · Garnishes</small></div>
            </div>
            <span className="pf-tiny pf-hero-foot">Editorial illustration — replaceable with real pastry photography</span>
          </div>
          <figcaption><span>Craft Focus: French Desserts &amp; Hotel Pastry</span><em>Abu Dhabi</em></figcaption>
        </figure>
      </section>

      <section className="pf-section pf-split" id="about">
        <div className="pf-side"><span className="pf-eyebrow">01 / About Me</span><h2>From Makassar to Abu Dhabi</h2></div>
        <div className="pf-copy">
          <p>My journey in pastry began in Makassar, South Sulawesi, Indonesia, where I worked as a Commis III with Swiss-Belhotel International from September 2023 to March 2024. Supporting daily pastry and bakery production for buffets and events gave me an early foundation in kitchen rhythm, basic pastry techniques, decoration, and station organization.</p>
          <p>Since June 2025, I have continued my career as a Commis Pastry at <strong>Sheraton Abu Dhabi Hotel &amp; Resort</strong> in Abu Dhabi, United Arab Emirates. Working in an international hotel environment has strengthened my focus on steady execution across breakfast, lunch, buffet, à la carte, and banquet dessert production.</p>
          <p>I am a <strong>French Dessert enthusiast</strong> who values quiet precision: preparing laminated doughs, tart bases, mousses, and decorative garnishes consistently, maintaining proper ingredient storage and labeling, and upholding strict <strong>HACCP</strong> hygiene and food safety standards even during high-volume service.</p>
        </div>
      </section>

      <section className="pf-section" id="experience">
        <span className="pf-eyebrow">02 / Experience</span>
        <h2 className="pf-h2">Kitchen &amp; Hospitality Experience</h2>
        <div className="pf-stack pf-stack-lg">{experiences.map(job=><article className="pf-card pf-job" key={job.title}>
          <div className="pf-job-head"><div><h3>{job.title}</h3><p>{job.company}</p></div><span className="pf-pill">{job.period}</span></div>
          <div className="pf-job-body">
            <div>
              <h4>Responsibilities</h4><ul>{job.responsibilities.map(t=><li key={t}>{t}</li>)}</ul>
              <h4>Key Contributions</h4><ul>{job.contributions.map(t=><li key={t}>{t}</li>)}</ul>
            </div>
            <aside className="pf-skills"><h4>Skills Developed</h4><div>{job.skills.map(s=><span key={s}>{s}</span>)}</div></aside>
          </div>
        </article>)}</div>
      </section>

      <section className="pf-section" id="expertise">
        <span className="pf-eyebrow">03 / Expertise</span>
        <h2 className="pf-h2">Pastry Craft &amp; Kitchen Capabilities</h2>
        <p className="pf-intro">Organized around competencies documented in Arya’s LinkedIn profile and hotel kitchen experience.</p>
        <div className="pf-grid-2">{expertise.map(group=><article className="pf-card pf-exp" key={group.title}>
          <h3>{group.title}</h3><p>{group.desc}</p><ul>{group.items.map(t=><li key={t}>{t}</li>)}</ul>
        </article>)}</div>
      </section>

      <section className="pf-section" id="gallery">
        <div className="pf-gallery-head">
          <div><span className="pf-eyebrow">04 / Pastry Gallery</span><h2 className="pf-h2">Craft &amp; Production Showcase</h2>
            <p className="pf-intro">Editorial visual studies representing Arya’s core pastry &amp; bakery focus areas. These illustrative artwork frames can be swapped directly with Arya’s real work photographs.</p></div>
          <div className="pf-filters">{filters.map(f=><button key={f} type="button" className={filter===f?'active':''} onClick={()=>setFilter(f)}>{f}</button>)}</div>
        </div>
        <p className="pf-gallery-note"><strong>Gallery Note:</strong> The artwork frames below illustrate the categories from Arya’s profile and are designed so real photographs from his work can be dropped in easily.</p>
        <div className="pf-grid-3">{visible.map(item=><article className="pf-card pf-work" key={item.id}>
          <div className="pf-work-media"><div className="pf-frame">
            {item.image ? <img src={item.image} alt={item.title}/> : <><em>{item.frame}</em><GalleryArt kind={item.art}/><span className="pf-tiny">Illustrative frame · Swap with real photo</span></>}
          </div></div>
          <div className="pf-work-body">
            <small>{item.cat}</small><h3>{item.title}</h3><p>{item.desc}</p>
            {openNote===item.id && <p className="pf-swap">To replace this frame with a real photo, add the image under Gallery in the admin dashboard (<code>/admin</code>) and publish it.</p>}
            <button type="button" className="pf-btn pf-btn-soft" onClick={()=>setOpenNote(openNote===item.id?null:item.id)}>View Notes &amp; Photo Swap Info</button>
          </div>
        </article>)}</div>
      </section>

      <section className="pf-section pf-split" id="achievements">
        <div className="pf-side"><span className="pf-eyebrow">05 / Achievements</span><h2>Standards, Milestones &amp; Credentials</h2></div>
        <div className="pf-stack">
          <article className="pf-card pf-ach"><small>Food Safety &amp; Quality</small><h3>HACCP Hygiene &amp; Storage Discipline</h3><p>Maintains high standards of hygiene and food safety according to HACCP, including proper storage and labeling of ingredients and finished products at Sheraton Abu Dhabi Hotel &amp; Resort.</p></article>
          <article className="pf-card pf-ach"><small>Service Execution &amp; Collaboration</small><h3>Multi-Service Pastry Production &amp; Dessert Ideation</h3><p>Supports daily buffet, à la carte, banquet, breakfast, and lunch pastry production in a fast-paced, high-volume kitchen while collaborating on new plated dessert ideas.</p></article>
          {(data.certifications||[]).map(c=><article className="pf-card pf-ach" key={c.id}><small>{c.issuer||'Professional Development'}</small><h3>{c.title}</h3>{c.description && <p>{c.description}</p>}</article>)}
          <article className="pf-card pf-ach pf-todo"><small>To be added</small><h3>Formal Certifications, Training Certificates &amp; Awards</h3><p>No formal culinary competition awards or standalone certificates are listed in the provided LinkedIn PDF export. Add verified HACCP certificates, culinary training credentials, or awards here once confirmed.</p></article>
        </div>
      </section>

      <section className="pf-section pf-split" id="education">
        <div className="pf-side"><span className="pf-eyebrow">06 / Education</span><h2>Education &amp; Training</h2></div>
        <div className="pf-stack">
          {(data.education||[]).length ? data.education.map(e=><article className="pf-card pf-ach" key={e.id}><small>{e.institution}</small><h3>{e.qualification||e.institution}</h3>{(e.field_of_study||e.description) && <p>{[e.field_of_study,e.description].filter(Boolean).join(' · ')}</p>}</article>)
          : <article className="pf-card pf-ach pf-todo"><small>To be updated from profile / records</small><h3>Formal Education &amp; Culinary Training Details Pending Verification</h3><p>Degree program, school/institution name, and graduation or training dates are not included in the exported LinkedIn PDF. To avoid fabricating academic records, please update this section with Arya’s verified school, culinary academy, or hospitality training history.</p></article>}
        </div>
      </section>

      <section className="pf-section pf-split pf-contact" id="contact">
        <div className="pf-side"><span className="pf-eyebrow">07 / Contact</span><h2>Professional Inquiries</h2>
          <p>Available for hospitality, hotel, resort, and culinary team connections. Reach out directly via email or LinkedIn.</p>
          <a className="pf-btn pf-btn-dark" href={'mailto:'+email}>Email Arya Bimastiar</a></div>
        <div className="pf-stack">
          <div className="pf-card pf-rows">
            <div className="pf-row"><div><small>Email</small><a href={'mailto:'+email}>{email}</a></div><CopyButton value={email}/></div>
            <div className="pf-row"><div><small>LinkedIn</small><a href={linkedin} target="_blank" rel="noreferrer">{linkedinLabel} <span>↗</span></a></div><CopyButton value={linkedin}/></div>
          </div>
          <div className="pf-channels"><h4>Additional channels — to be completed (not in LinkedIn PDF export)</h4>
            <div>{channels.map(([name,value])=><div key={name}><span>{name}</span>{value ? <a href={value} target="_blank" rel="noreferrer">{value}</a> : <em>To be added</em>}</div>)}</div></div>
        </div>
      </section>
    </main>

    <footer className="pf-footer"><div className="pf-wrap">
      <div className="pf-footer-row"><strong>Arya Bimastiar · Commis Pastry</strong><span>© {new Date().getFullYear()} Arya Bimastiar. All rights reserved.</span></div>
      <p>Verification Note: Factual experience, location, and skill entries are based on Arya Bimastiar’s exported LinkedIn PDF profile. Any unverified fields (such as formal education history, standalone certificates/awards, phone number, and social handles beyond LinkedIn) are explicitly marked for completion.</p>
    </div></footer>
  </div>
}

function Admin(props) {
  const {profile,setProfile,data,active,setActive,editing,setEditing,form,setForm,notice,setNotice,busy,setBusy,loadAdmin,saveItem,deleteItem,startNew,startEdit,saveProfile,uploadImage,signOut} = props
  useEffect(()=>{loadAdmin()},[])
  const current = sections[active]
  return <div className="admin-shell"><aside className="admin-sidebar"><a className="wordmark" href="/">ARYA BIMASTIAR<span>STUDIO / ADMIN</span></a><div className="admin-nav-label">CONTENT</div><button className={active==='profile'?'selected':''} onClick={()=>{setActive('profile');setEditing(null)}}>↗ Profile</button>{Object.entries(sections).map(([key,value])=><button key={key} className={active===key?'selected':''} onClick={()=>{setActive(key);setEditing(null)}}>↗ {value.label}</button>)}<div className="sidebar-bottom"><a href="/" target="_blank">View website ↗</a><button onClick={signOut}>Sign out ↗</button></div></aside>
    <main className="admin-main"><header className="admin-top"><div><span className="eyebrow">WORKSPACE / ARYA BIMASTIAR</span><h1>{active==='profile'?'Profile settings':current.label}</h1></div><span className="admin-status">● LIVE DATABASE</span></header>
      {notice && <div className="admin-notice">{notice}<button onClick={()=>setNotice('')}>×</button></div>}
      {active==='profile' ? <form className="editor-card" onSubmit={saveProfile}><div className="editor-title"><div><h2>Personal information</h2><p>Informasi yang tampil pada halaman utama portfolio.</p></div></div><div className="form-grid">{[['full_name','Nama lengkap'],['role_title','Jabatan'],['tagline','Tagline'],['location','Lokasi'],['email','Email'],['phone','Nomor telepon'],['linkedin_url','LinkedIn URL'],['instagram_url','Instagram URL'],['portrait_url','URL foto profil']].map(([key,label])=><label key={key}>{label}<input value={profile[key]||''} onChange={e=>setProfile({...profile,[key]:e.target.value})}/></label>)}<label className="wide">Biografi<textarea rows="6" value={profile.biography||''} onChange={e=>setProfile({...profile,biography:e.target.value})}/></label><label className="wide">Upload foto profil<input type="file" accept="image/*" onChange={e=>uploadImage(e.target.files?.[0],url=>setProfile(p=>({...p,portrait_url:url})))}/></label></div><button className="button dark" disabled={busy}>Save profile</button></form>
      : <><div className="list-toolbar"><p>{(data[active]||[]).length} item tersimpan</p><button className="button dark" onClick={startNew}>＋ Tambah {current.singular}</button></div>
      {editing!==null && <form className="editor-card" onSubmit={saveItem}><div className="editor-title"><div><h2>{editing==='new'?'Tambah':'Edit'} {current.singular}</h2><p>Lengkapi informasi di bawah ini.</p></div><button type="button" className="close-button" onClick={()=>setEditing(null)}>×</button></div><div className="form-grid">{current.fields.map(([key,label,type,required])=><label key={key} className={type==='textarea'?'wide':''}>{type==='checkbox'?<span className="check-row"><input type="checkbox" checked={!!form[key]} onChange={e=>setForm({...form,[key]:e.target.checked})}/>{label}</span>:<>{label}{type==='textarea'?<textarea rows="4" required={required} value={form[key]??''} onChange={e=>setForm({...form,[key]:e.target.value})}/>:<input type={type} required={required} value={form[key]??''} onChange={e=>setForm({...form,[key]:type==='number'?Number(e.target.value):e.target.value})}/>}</>}</label>)}
      {active==='gallery_items' && <label className="wide">Upload gambar<input type="file" accept="image/*" onChange={e=>uploadImage(e.target.files?.[0],url=>setForm(f=>({...f,image_url:url})))}/><small>JPG, PNG, WebP atau AVIF. Maksimal 10 MB.</small></label>}</div><div className="editor-actions"><button type="button" className="button light" onClick={()=>setEditing(null)}>Batal</button><button className="button dark" disabled={busy}>{busy?'Menyimpan…':'Simpan perubahan'}</button></div></form>}
      <div className="records">{(data[active]||[]).map(item=><article className="record" key={item.id}>{active==='gallery_items' && <img src={item.image_url} alt=""/>}<div className="record-info"><strong>{item.position||item.institution||item.name||item.title||item.company}</strong><span>{item.company||item.qualification||item.category||item.issuer||item.description||'—'}</span></div><span className={item.is_published?'published':'draft'}>{item.is_published?'Published':'Hidden'}</span><button onClick={()=>startEdit(item)}>Edit</button><button className="delete" onClick={()=>deleteItem(item.id)}>Delete</button></article>)}{!(data[active]||[]).length && <div className="empty-state"><span>NO CONTENT YET</span><p>Mulai tambahkan {current.label.toLowerCase()} pertama.</p></div>}</div></>}
    </main>
  </div>
}

export default App
