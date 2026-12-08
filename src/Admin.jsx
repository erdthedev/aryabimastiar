import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { sections } from './content.js'
import { setupSql } from './setupSql.js'

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
const clone = v => JSON.parse(JSON.stringify(v))
const isMissingTable = e => !!e && (['42P01', 'PGRST205'].includes(e.code) || /site_content/i.test(e.message || ''))

/* ---------- field editors ---------- */
function ImageField({ field, value, onChange, upload }) {
  const [state, setState] = useState('')
  const input = useRef(null)
  async function pick(e) {
    const file = e.target.files?.[0]; e.target.value = ''
    if (!file) return
    setState('Mengunggah…')
    try { onChange(await upload(file)); setState('') } catch (err) { setState(err.message || 'Gagal mengunggah') }
  }
  return <div className="ad-image">
    {value ? <img src={value} alt="" /> : <div className="ad-image-empty">Belum ada foto</div>}
    <div className="ad-image-ctl">
      <input type="text" placeholder="https://… atau upload foto" value={value || ''} onChange={e => onChange(e.target.value)} />
      <div className="ad-row">
        <button type="button" className="ad-btn" onClick={() => input.current?.click()}>Upload foto</button>
        {value && <button type="button" className="ad-btn ghost" onClick={() => onChange('')}>Hapus foto</button>}
        <input ref={input} type="file" accept="image/*" hidden onChange={pick} />
      </div>
      {state && <small className="ad-warn">{state}</small>}
    </div>
  </div>
}

function ListField({ field, value, onChange, upload }) {
  const items = Array.isArray(value) ? value : []
  const [open, setOpen] = useState(0)
  const set = next => onChange(next)
  const update = (i, key, v) => set(items.map((it, k) => (k === i ? { ...it, [key]: v } : it)))
  const move = (i, d) => { const j = i + d; if (j < 0 || j >= items.length) return; const n = items.slice();[n[i], n[j]] = [n[j], n[i]]; set(n); setOpen(j) }
  const remove = i => { if (confirm('Hapus item ini?')) { set(items.filter((_, k) => k !== i)); setOpen(null) } }
  const add = () => { set([...items, clone(field.blank)]); setOpen(items.length) }
  return <div className="ad-list">
    {items.length === 0 && <p className="ad-empty">Belum ada item.</p>}
    {items.map((item, i) => <div className={'ad-item' + (open === i ? ' open' : '')} key={i}>
      <div className="ad-item-head">
        <button type="button" className="ad-item-toggle" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>
          <span className="ad-chev">▸</span><span className="ad-item-num">{i + 1}</span><span className="ad-item-title">{item[field.itemTitle] || 'Item baru'}</span>
        </button>
        <div className="ad-item-actions">
          <button type="button" aria-label="Naik" disabled={i === 0} onClick={() => move(i, -1)}>↑</button>
          <button type="button" aria-label="Turun" disabled={i === items.length - 1} onClick={() => move(i, 1)}>↓</button>
          <button type="button" aria-label="Hapus" className="danger" onClick={() => remove(i)}>✕</button>
        </div>
      </div>
      {open === i && <div className="ad-item-body">{field.fields.map(f => <Field key={f.key} field={f} value={item[f.key]} onChange={v => update(i, f.key, v)} upload={upload} />)}</div>}
    </div>)}
    <button type="button" className="ad-btn add" onClick={add}>＋ Tambah item</button>
  </div>
}

function Field({ field, value, onChange, upload }) {
  const { type } = field
  let control
  if (type === 'text') control = <input type="text" value={value ?? ''} onChange={e => onChange(e.target.value)} />
  else if (type === 'textarea') control = <textarea rows={field.rows || 4} value={value ?? ''} onChange={e => onChange(e.target.value)} />
  else if (type === 'lines') control = <textarea rows={Math.max(3, (Array.isArray(value) ? value.length : 0) + 1)} value={Array.isArray(value) ? value.join('\n') : ''} onChange={e => onChange(e.target.value.split('\n'))} />
  else if (type === 'select') control = <select value={value ?? ''} onChange={e => onChange(e.target.value)}>{field.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
  else if (type === 'image') control = <ImageField field={field} value={value} onChange={onChange} upload={upload} />
  else if (type === 'list') return <div className="ad-field wide"><span className="ad-label">{field.label}</span><ListField field={field} value={value} onChange={onChange} upload={upload} /></div>
  const wide = type === 'textarea' || type === 'lines' || type === 'image'
  return <div className={'ad-field' + (wide ? ' wide' : '')}><label><span className="ad-label">{field.label}</span>{type === 'image' ? null : control}</label>{type === 'image' && control}{field.help && <small className="ad-help">{field.help}</small>}</div>
}

/* ---------- admin shell ---------- */
export default function Admin({ supabase, content, tableMissing, reload, signOut, go }) {
  const [active, setActive] = useState(sections[0].id)
  const [drafts, setDrafts] = useState({})
  const [toast, setToast] = useState(null)
  const [busy, setBusy] = useState(false)
  const [menu, setMenu] = useState(false)
  const [sqlNeeded, setSqlNeeded] = useState(tableMissing)
  const [copied, setCopied] = useState(false)
  useEffect(() => setSqlNeeded(tableMissing), [tableMissing])

  const section = sections.find(s => s.id === active)
  const draft = drafts[active] ?? content[active]
  const dirtyIds = useMemo(() => sections.filter(s => drafts[s.id] && !same(drafts[s.id], content[s.id])).map(s => s.id), [drafts, content])
  const dirty = dirtyIds.includes(active)

  const say = useCallback((type, text) => { setToast({ type, text }); clearTimeout(say.t); say.t = setTimeout(() => setToast(null), 4500) }, [])
  const setField = (key, v) => setDrafts(d => ({ ...d, [active]: { ...(d[active] ?? content[active]), [key]: v } }))

  async function upload(file) {
    if (!file.type.startsWith('image/')) throw new Error('File harus berupa gambar.')
    if (file.size > 10 * 1024 * 1024) throw new Error('Ukuran maksimal 10 MB.')
    const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '')
    const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`
    const { error } = await supabase.storage.from('portfolio-media').upload(path, file, { upsert: false, contentType: file.type })
    if (error) throw new Error(error.message)
    return supabase.storage.from('portfolio-media').getPublicUrl(path).data.publicUrl
  }

  async function save() {
    if (busy) return
    setBusy(true)
    const { error } = await supabase.from('site_content').upsert({ key: active, value: draft, updated_at: new Date().toISOString() })
    if (error) {
      if (isMissingTable(error)) { setSqlNeeded(true); say('error', 'Tabel site_content belum dibuat. Jalankan SQL setup di bawah dulu.') }
      else say('error', error.message)
      setBusy(false); return
    }
    await reload()
    setDrafts(d => { const n = { ...d }; delete n[active]; return n })
    setBusy(false); say('ok', `“${section.title}” berhasil disimpan dan sudah tampil di website.`)
  }
  async function reset() {
    if (!confirm(`Kembalikan “${section.title}” ke teks bawaan? Perubahan yang sudah disimpan akan dihapus.`)) return
    setBusy(true)
    const { error } = await supabase.from('site_content').delete().eq('key', active)
    if (error) { say('error', error.message); setBusy(false); return }
    await reload(); setDrafts(d => { const n = { ...d }; delete n[active]; return n }); setBusy(false); say('ok', 'Dikembalikan ke teks bawaan.')
  }
  const discard = () => setDrafts(d => { const n = { ...d }; delete n[active]; return n })

  const saveRef = useRef(save); saveRef.current = save
  useEffect(() => {
    const onKey = e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); if (dirty) saveRef.current() } }
    const onUnload = e => { if (dirtyIds.length) { e.preventDefault(); e.returnValue = '' } }
    window.addEventListener('keydown', onKey); window.addEventListener('beforeunload', onUnload)
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('beforeunload', onUnload) }
  }, [dirty, dirtyIds.length])

  function choose(id) { setActive(id); setMenu(false); window.scrollTo(0, 0) }
  async function copySql() { try { await navigator.clipboard.writeText(setupSql); setCopied(true); setTimeout(() => setCopied(false), 1800) } catch { /* ignore */ } }

  return <div className="ad-shell">
    <header className="ad-mobilebar">
      <strong>Admin</strong>
      <button type="button" className="ad-burger" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu(m => !m)}><span /><span /><span /></button>
    </header>
    {menu && <div className="ad-scrim" onClick={() => setMenu(false)} />}
    <aside className={'ad-side' + (menu ? ' open' : '')}>
      <div className="ad-brand"><strong>Arya Bimastiar</strong><span>Dashboard konten</span></div>
      <div className="ad-nav-label">Edit bagian website</div>
      <nav>{sections.map(s => <button key={s.id} className={active === s.id ? 'on' : ''} onClick={() => choose(s.id)}>
        <span>{s.title}</span>{dirtyIds.includes(s.id) && <b title="Belum disimpan" />}
      </button>)}</nav>
      <div className="ad-side-foot">
        <a href="/" target="_blank" rel="noreferrer">Lihat website ↗</a>
        <button onClick={signOut}>Keluar</button>
      </div>
    </aside>

    <main className="ad-main">
      <div className="ad-head">
        <span className="ad-eyebrow">Bagian website</span>
        <h1>{section.title}</h1>
        <p>{section.desc}</p>
      </div>

      {sqlNeeded && <div className="ad-alert">
        <strong>Satu langkah setup diperlukan</strong>
        <p>Agar teks bisa disimpan, buat tabel <code>site_content</code> sekali saja: buka Supabase → <em>SQL Editor</em> → tempel SQL ini → <em>Run</em>. Setelah itu muat ulang halaman ini.</p>
        <details><summary>Lihat SQL</summary><pre>{setupSql}</pre></details>
        <button type="button" className="ad-btn" onClick={copySql}>{copied ? 'Tersalin ✓' : 'Salin SQL'}</button>
      </div>}

      <form className="ad-card" onSubmit={e => { e.preventDefault(); if (dirty) save() }}>
        <div className="ad-fields">{section.fields.map(f => <Field key={active + f.key} field={f} value={draft[f.key]} onChange={v => setField(f.key, v)} upload={upload} />)}</div>
      </form>

      <div className="ad-savebar">
        <span className={'ad-status' + (dirty ? ' dirty' : '')}>{dirty ? '● Ada perubahan yang belum disimpan' : '✓ Semua tersimpan'}</span>
        <div className="ad-row">
          <button type="button" className="ad-btn ghost" onClick={reset} disabled={busy}>Kembalikan ke bawaan</button>
          {dirty && <button type="button" className="ad-btn" onClick={discard} disabled={busy}>Batalkan</button>}
          <button type="button" className="ad-btn primary" onClick={save} disabled={!dirty || busy}>{busy ? 'Menyimpan…' : 'Simpan perubahan'}</button>
        </div>
      </div>
    </main>
    {toast && <div className={'ad-toast ' + toast.type} role="status">{toast.text}<button onClick={() => setToast(null)} aria-label="Tutup">×</button></div>}
  </div>
}
