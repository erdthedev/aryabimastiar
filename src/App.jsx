import { useEffect, useMemo, useState } from 'react'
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
  const gallery = data.gallery_items || []
  return <div className="site">
    <header className="topbar"><a className="wordmark" href="/" onClick={e=>{e.preventDefault();go('/')}}>ARYA BIMASTIAR<span>PORTFOLIO</span></a><nav><a href="#about">About</a><a href="#experience">Experience</a><a href="#works">Works</a><a href="#contact">Contact</a></nav><a className="admin-link" href="/admin" onClick={e=>{e.preventDefault();go('/admin')}}>Admin ↗</a></header>
    <main>
      <section className="hero">
        <div className="hero-copy"><span className="eyebrow">CULINARY / PASTRY</span><h1>Crafting moments,<br/><em>one pastry at a time.</em></h1><p className="hero-sub">{profile.tagline || 'A pastry portfolio by Arya Bimastiar.'}</p><div className="hero-actions"><a className="button dark" href="#works">Explore my works <span>↗</span></a><a className="text-link" href="#contact">Get in touch</a></div><div className="hero-meta"><span>01 — PORTFOLIO</span><span>{profile.location || 'BASED IN INDONESIA'}</span></div></div>
        <div className="hero-image">{profile.portrait_url ? <img src={profile.portrait_url} alt={profile.full_name}/> : <div className="image-placeholder"><span>PASTRY<br/>PORTFOLIO</span><small>IMAGE COMING SOON</small></div>}<span className="image-index">FIG. 01 / {profile.role_title || 'PASTRY'}</span></div>
      </section>
      <section className="intro section-pad" id="about"><div className="section-kicker">01 / ABOUT</div><div><h2>Good pastry is a balance of <em>precision and feeling.</em></h2><p>{profile.biography || 'This space is ready for Arya’s story, approach to pastry, and professional journey.'}</p><div className="profile-facts"><span>{profile.full_name}</span><span>{profile.role_title}</span><span>{profile.location || 'Location not set'}</span></div></div></section>
      <section className="works section-pad" id="works"><div className="section-heading"><div><div className="section-kicker">02 / SELECTED WORKS</div><h2>Made with <em>intention.</em></h2></div><span className="muted-count">{String(gallery.length).padStart(2,'0')} WORKS</span></div>{loading ? <p>Loading portfolio…</p> : gallery.length ? <div className="gallery-grid">{gallery.map((item,i)=><article className="work-card" key={item.id}><div className="work-image"><img src={item.image_url} alt={item.title}/><span>0{i+1}</span></div><div className="work-caption"><div><h3>{item.title}</h3><p>{item.description}</p></div><small>{item.category}</small></div></article>)}</div> : <div className="empty-gallery">Selected pastry works will appear here.<span>— GALLERY</span></div>}</section>
      <section className="timeline section-pad" id="experience"><div className="section-heading"><div><div className="section-kicker">03 / THE JOURNEY</div><h2>Experience & <em>learning.</em></h2></div></div><div className="timeline-columns"><div><h3>Experience</h3>{(data.experiences||[]).length ? data.experiences.map(x=><div className="timeline-item" key={x.id}><span>{dateRange(x.start_date,x.end_date,x.is_current)}</span><h4>{x.position}</h4><p>{x.company}{x.location ? ' · '+x.location : ''}</p><small>{x.description}</small></div>) : <p className="muted">Professional experience will be added soon.</p>}</div><div><h3>Education</h3>{(data.education||[]).length ? data.education.map(x=><div className="timeline-item" key={x.id}><span>{dateRange(x.start_date,x.end_date,false)}</span><h4>{x.qualification || x.institution}</h4><p>{x.institution}</p><small>{x.field_of_study}</small></div>) : <p className="muted">Education details will be added soon.</p>}<h3 className="subheading">Certifications</h3>{(data.certifications||[]).map(x=><div className="timeline-item compact" key={x.id}><h4>{x.title}</h4><p>{x.issuer}</p></div>)}</div></div></section>
      <section className="skills section-pad"><div className="section-kicker">04 / EXPERTISE</div><div className="skills-content"><h2>Tools of the <em>craft.</em></h2><div className="skill-list">{(data.skills||[]).length ? data.skills.map(x=><span key={x.id}>{x.name}<small>{x.category}</small></span>) : <p className="muted">Keahlian akan ditampilkan di sini.</p>}</div></div></section>
      <section className="contact section-pad" id="contact"><div className="section-kicker">05 / CONTACT</div><div><h2>Let’s create something <em>meaningful.</em></h2><p>For opportunities, collaborations, or just to say hello.</p><div className="contact-links">{profile.email && <a href={'mailto:'+profile.email}>{profile.email} ↗</a>}{profile.phone && <a href={'tel:'+profile.phone}>{profile.phone} ↗</a>}{profile.linkedin_url && <a href={profile.linkedin_url} target="_blank" rel="noreferrer">LinkedIn ↗</a>}{profile.instagram_url && <a href={profile.instagram_url} target="_blank" rel="noreferrer">Instagram ↗</a>}</div></div></section>
    </main><footer><span>© {new Date().getFullYear()} ARYA BIMASTIAR</span><span>MADE WITH CARE · INDONESIA</span><a href="#top" onClick={e=>{e.preventDefault();window.scrollTo({top:0,behavior:'smooth'})}}>BACK TO TOP ↑</a></footer>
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
