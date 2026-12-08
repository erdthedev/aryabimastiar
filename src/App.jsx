import React, { useCallback, useEffect, useState } from 'react'
import { createClient } from '@supabase/supabase-js'
import Public from './Public.jsx'
import Admin from './Admin.jsx'
import { mergeContent } from './content.js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://jkbvtmoyohmtumyeabgm.supabase.co'
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
export const supabase = supabaseKey ? createClient(supabaseUrl, supabaseKey) : null

const isMissingTable = error => !!error && (['42P01', 'PGRST205', 'PGRST200'].includes(error.code) || /site_content/i.test(error.message || '') && /(not find|does not exist|schema cache)/i.test(error.message || ''))

export default function App() {
  const [content, setContent] = useState(() => mergeContent([]))
  const [ready, setReady] = useState(false)
  const [tableMissing, setTableMissing] = useState(false)
  const [session, setSession] = useState(null)
  const [authReady, setAuthReady] = useState(!supabase)
  const [isAdmin, setIsAdmin] = useState(false)
  const [route, setRoute] = useState(location.pathname)
  const [login, setLogin] = useState({ email: '', password: '' })
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')

  const loadContent = useCallback(async () => {
    if (!supabase) { setReady(true); return }
    try {
      const { data, error } = await supabase.from('site_content').select('key,value')
      if (error) setTableMissing(isMissingTable(error))
      else { setTableMissing(false); setContent(mergeContent(data)) }
    } catch { /* keep defaults */ } finally { setReady(true) }
  }, [])

  useEffect(() => {
    loadContent()
    const t = setTimeout(() => setReady(true), 2500)
    const onPop = () => setRoute(location.pathname)
    window.addEventListener('popstate', onPop)
    let sub
    if (supabase) {
      supabase.auth.getSession().then(({ data }) => { setSession(data.session); setAuthReady(true) })
      sub = supabase.auth.onAuthStateChange((_e, next) => setSession(next)).data.subscription
    }
    return () => { clearTimeout(t); window.removeEventListener('popstate', onPop); sub?.unsubscribe() }
  }, [loadContent])

  useEffect(() => {
    let live = true
    async function check() {
      if (!supabase || !session?.user) { setIsAdmin(false); return }
      const { data, error } = await supabase.from('admin_users').select('user_id').eq('user_id', session.user.id).maybeSingle()
      if (live) setIsAdmin(!error && !!data)
    }
    check()
    return () => { live = false }
  }, [session])

  const isAdminRoute = route === '/admin' || route.startsWith('/admin/')
  useEffect(() => { document.documentElement.classList.toggle('is-admin', isAdminRoute) }, [isAdminRoute])

  function go(path) { history.pushState({}, '', path); setRoute(path); window.scrollTo(0, 0) }

  async function signIn(e) {
    e.preventDefault(); setBusy(true); setNotice('')
    const { error } = await supabase.auth.signInWithPassword(login)
    setBusy(false)
    if (error) setNotice(error.message)
  }
  async function signOut() { await supabase.auth.signOut(); go('/') }

  if (!isAdminRoute) return <Public content={content} ready={ready} go={go} />

  if (!supabase) return <main className="auth-wrap"><div className="auth-card"><span className="auth-eyebrow">ARYA BIMASTIAR / ADMIN</span><h1>Hubungkan Supabase.</h1><p>Tambahkan <code>VITE_SUPABASE_PUBLISHABLE_KEY</code> di Environment Variables (Vercel atau <code>.env.local</code>), lalu jalankan ulang / deploy ulang.</p><a className="auth-back" href="/" onClick={e => { e.preventDefault(); go('/') }}>← Kembali ke website</a></div></main>
  if (!authReady) return <main className="auth-wrap"><div className="auth-card"><p>Memuat…</p></div></main>

  if (!session) return <main className="auth-wrap"><div className="auth-card">
    <a className="auth-back" href="/" onClick={e => { e.preventDefault(); go('/') }}>← Kembali ke website</a>
    <span className="auth-eyebrow">AREA PRIVAT</span><h1>Masuk admin</h1><p>Masuk untuk mengelola isi website portfolio.</p>
    <form onSubmit={signIn} className="auth-form">
      <label>Email<input type="email" required autoComplete="username" value={login.email} onChange={e => setLogin({ ...login, email: e.target.value })} /></label>
      <label>Password<input type="password" required autoComplete="current-password" value={login.password} onChange={e => setLogin({ ...login, password: e.target.value })} /></label>
      <button className="ad-btn primary block" disabled={busy}>{busy ? 'Memproses…' : 'Masuk ke dashboard'}</button>
    </form>{notice && <p className="auth-error">{notice}</p>}
  </div></main>

  if (!isAdmin) return <main className="auth-wrap"><div className="auth-card"><span className="auth-eyebrow">AKSES TERBATAS</span><h1>Akun belum terdaftar.</h1><p>Login berhasil, tetapi akun ini belum punya akses admin. Tambahkan user ID akun ini ke tabel <code>admin_users</code> di Supabase.</p><button className="ad-btn primary" onClick={signOut}>Keluar</button></div></main>

  return <Admin supabase={supabase} content={content} tableMissing={tableMissing} reload={loadContent} signOut={signOut} go={go} />
}
