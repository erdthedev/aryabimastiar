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

  return <Public profile={profile} data={data} loading={loading} go={go}/>
}

function Public({profile,data,loading,go}) {
  const [filter,setFilter] = useState('All')
  const gallery = data.gallery_items || []
  const categories = ['All', ...new Set(gallery.map(item => item.category).filter(Boolean))]
  const skillGroups = [
    {title:'Pastry & Bakery Craft',desc:'Hands-on preparation of traditional pastry components and desserts with attention to detail.',match:/pastry|french|laminated|tart|cake|mousse|garnish/i},
    {title:'Food Preparation & Kitchen Operations',desc:'Structured daily mise en place and service preparation across multiple hotel operations.',match:/preparation|mise|buffet|à la carte|banquet|plating/i},
    {title:'Food Safety & Hygiene',desc:'Consistent attention to food safety practices from receiving and handling through finished dessert presentation.',match:/food safety|haccp|storage|label/i},
    {title:'Teamwork & Culinary Breadth',desc:'A collaborative approach to kitchen work, service coordination, and continuous improvement.',match:/teamwork|attention|detail/i}
  ]
  return <div className="site editorial-site" id="top">
    <header className="editorial-nav">
      <a className="editorial-brand" href="/" onClick={e=>{e.preventDefault();go('/')}}>Arya Bimastiar</a>
      <nav>
        <a href="#about">About</a><a href="#experience">Experience</a><a href="#expertise">Expertise</a><a href="#gallery">Gallery</a><a href="#achievements">Achievements</a><a href="#education">Education</a><a href="#contact">Contact</a>
      </nav>
    </header>
    <main>
      <section className="editorial-hero">
        <div className="editorial-hero-copy">
          <span className="eyebrow">COMMIS PASTRY · ABU DHABI, UAE</span>
          <h1>{profile.full_name || 'Arya Bimastiar'}</h1>
          <p className="editorial-role">Currently <strong>{profile.role_title || 'Commis Pastry'}</strong> at <strong>Sheraton Abu Dhabi Hotel &amp; Resort</strong></p>
          <p className="editorial-lead">{profile.tagline}</p>
          <div className="editorial-actions"><a className="button dark" href="#contact">Get in Touch <span>↗</span></a><a className="editorial-text-link" href="#gallery">Explore Pastry Gallery</a></div>
          <div className="editorial-note">French dessert enthusiast · Detail, craft &amp; kitchen precision</div>
        </div>
        <div className="editorial-hero-art" aria-label="Pastry portfolio illustration">
          <div className="art-topline">A STUDY IN PASTRY &amp; PRECISION</div>
          <div className="pastry-art">
            <div className="art-croissant"><i></i><b></b></div>
            <div className="art-tart"><i></i><b></b></div>
            <div className="art-choux"><i></i></div>
          </div>
          <div className="art-caption"><span>Precision in layers. Beauty in detail.</span><small>FIG. 01 — PASTRY STUDY</small></div>
        </div>
      </section>

      <section className="editorial-section editorial-about" id="about">
        <div className="editorial-side"><span>01 / ABOUT ME</span><h2>From the kitchen,<br/><em>with intention.</em></h2></div>
        <div className="editorial-main-copy">
          <p>{profile.biography}</p>
          <div className="editorial-facts"><span><small>NAME</small>{profile.full_name}</span><span><small>CURRENT ROLE</small>{profile.role_title}</span><span><small>BASED IN</small>{profile.location}</span></div>
        </div>
      </section>

      <section className="editorial-section" id="experience">
        <div className="editorial-side"><span>02 / EXPERIENCE</span><h2>Kitchen &amp;<br/><em>Hospitality Experience</em></h2></div>
        <div className="editorial-stack">
          {(data.experiences||[]).length ? data.experiences.map((item,i)=><article className="editorial-card experience-card" key={item.id}>
            <div className="experience-heading"><div><h3>{item.position}</h3><p>{item.company}{item.location ? ' · '+item.location : ''}</p></div><span className="date-pill">{dateRange(item.start_date,item.end_date,item.is_current)}</span></div>
            <div className="experience-body"><div><h4>RESPONSIBILITIES</h4><p>{item.description}</p></div><div className="skills-delivered"><h4>SKILLS DELIVERED</h4><div>{(data.skills||[]).slice(0,6).map(skill=><span key={skill.id}>{skill.name}</span>)}</div></div></div>
          </article>) : <div className="editorial-card"><p>Professional experience will be added here.</p></div>}
        </div>
      </section>

      <section className="editorial-section" id="expertise">
        <div className="editorial-side"><span>03 / EXPERTISE</span><h2>Pastry Craft &amp;<br/><em>Kitchen Capabilities</em></h2></div>
        <div className="editorial-main-copy">
          <p className="editorial-section-intro">Organized around competencies developed through hands-on kitchen and hotel service experience.</p>
          <div className="expertise-grid">{skillGroups.map(group=>{
            const matches=(data.skills||[]).filter(skill=>group.match.test(skill.name+' '+(skill.category||'')))
            return <article className="editorial-card expertise-card" key={group.title}><h3>{group.title}</h3><p>{group.desc}</p><ul>{(matches.length?matches:(data.skills||[]).slice(0,3)).slice(0,5).map(skill=><li key={skill.id}>{skill.name}</li>)}</ul></article>
          })}</div>
        </div>
      </section>

      <section className="editorial-section gallery-section" id="gallery">
        <div className="editorial-side"><span>04 / PASTRY GALLERY</span><h2>Craft &amp; Production<br/><em>Showcase</em></h2></div>
        <div className="editorial-main-copy">
          <p className="editorial-section-intro">Editorial visuals and selected pastry work will live here as the portfolio grows.</p>
          <div className="gallery-filters">{categories.map(category=><button key={category} className={filter===category?'active':''} onClick={()=>setFilter(category)}>{category}</button>)}</div>
          {loading ? <p className="editorial-muted">Loading gallery…</p> : gallery.filter(item=>filter==='All'||item.category===filter).length ? <div className="editorial-gallery-grid">{gallery.filter(item=>filter==='All'||item.category===filter).map((item,i)=><article className="editorial-card gallery-card" key={item.id}><img src={item.image_url} alt={item.title}/><div><small>{item.category||'PASTRY WORK'}</small><h3>{item.title}</h3><p>{item.description}</p></div></article>)}</div> : <div className="gallery-coming"><div className="gallery-symbol">✳</div><h3>Pastry work, in the making.</h3><p>Selected creations will appear here once photographs are added.</p><span>GALLERY / {String(gallery.length).padStart(2,'0')} WORKS</span></div>}
        </div>
      </section>

      <section className="editorial-section" id="achievements">
        <div className="editorial-side"><span>05 / ACHIEVEMENTS</span><h2>Standards,<br/><em>Milestones &amp; Credentials</em></h2></div>
        <div className="editorial-stack">{(data.certifications||[]).length ? data.certifications.map(item=><article className="editorial-card achievement-card" key={item.id}><div><small>{item.issuer || 'PROFESSIONAL DEVELOPMENT'}</small><h3>{item.title}</h3><p>{item.description}</p></div>{item.issued_at && <span className="date-pill">{dateRange(item.issued_at,null,false)}</span>}</article>) : <div className="editorial-card"><h3>Professional development</h3><p>Training and achievements will be listed here.</p></div>}</div>
      </section>

      <section className="editorial-section" id="education">
        <div className="editorial-side"><span>06 / EDUCATION</span><h2>Education &amp;<br/><em>Training</em></h2></div>
        <div className="editorial-stack">{(data.education||[]).length ? data.education.map(item=><article className="editorial-card education-card" key={item.id}><small>{dateRange(item.start_date,item.end_date,false)}</small><h3>{item.qualification || item.institution}</h3><p>{item.institution}</p>{item.field_of_study && <span>{item.field_of_study}</span>}{item.description && <p>{item.description}</p>}</article>) : <div className="editorial-card"><h3>Education details pending verification</h3></div>}</div>
      </section>

      <section className="editorial-section contact-section" id="contact">
        <div className="editorial-side"><span>07 / CONTACT</span><h2>Professional<br/><em>Inquiries</em></h2></div>
        <div className="editorial-main-copy"><p>For professional opportunities, culinary collaborations, or a conversation about pastry and hospitality.</p><a className="button dark" href={'mailto:'+profile.email}>Email Arya Bimastiar ↗</a><div className="contact-details">{profile.email && <div><small>EMAIL</small><a href={'mailto:'+profile.email}>{profile.email}</a></div>}{profile.phone && <div><small>PHONE</small><a href={'tel:'+profile.phone}>{profile.phone}</a></div>}{profile.linkedin_url && <div><small>LINKEDIN</small><a href={profile.linkedin_url} target="_blank" rel="noreferrer">LinkedIn profile ↗</a></div>}</div></div>
      </section>
    </main>
    <footer className="editorial-footer"><span>Arya Bimastiar · Commis Pastry</span><span>© {new Date().getFullYear()} · ALL RIGHTS RESERVED</span><a href="#top">BACK TO TOP ↑</a></footer>
  </div>
}

function dateRange(a,b,current) { const fmt = v => v ? new Date(v+'T00:00:00').toLocaleDateString('en-US',{month:'short',year:'numeric'}) : ''; return [fmt(a),current?'Present':fmt(b)].filter(Boolean).join(' — ') || 'Date not set' }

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
