import { useEffect, useState } from 'react'
import { Link, Navigate, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { Search } from './components/Search'
import { modules, parts } from './content'
import { useDone } from './lib/progress'
import { Glossary } from './pages/Glossary'
import { Home } from './pages/Home'
import { ModulePage } from './pages/ModulePage'
import { Playground } from './pages/Playground'

const initialDark = () => { try { const t = localStorage.getItem('edj25:theme'); return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches } catch { return false } }
const top = [['/', 'Módulos'], ['/glossario', 'Glossário'], ['/playground', 'Playground']] as const

function Sidebar({ onNavigate }: { onNavigate: () => void }) {
  const done = useDone()
  const { pathname } = useLocation()
  return (
    <>
      <div className="lg:hidden mb-4 grid gap-1">
        {top.map(([to, l]) => <NavLink key={to} to={to} end onClick={onNavigate} className={({ isActive }) => `px-3 py-2 rounded-lg text-sm font-medium ${isActive ? 'bg-accent-soft text-accent' : ''}`}>{l}</NavLink>)}
      </div>
      {parts.map(p => {
        const ms = modules.filter(m => m.part === p), nd = ms.filter(m => done.includes(m.id)).length
        return (
          <details key={p} open className="group mb-2">
            <summary className="flex items-center gap-2 list-none px-2 py-1.5 rounded-lg hover:bg-panel [&::-webkit-details-marker]:hidden">
              <span className="text-[10px] text-muted transition-transform group-open:rotate-90" aria-hidden>▶</span>
              <span className="eyebrow flex-1 truncate">{p}</span>
              <span className={`text-[10px] font-mono ${nd === ms.length ? 'text-ok' : 'text-muted'}`}>{nd}/{ms.length}</span>
            </summary>
            <div className="mt-1 ml-3 pl-2 border-l border-line">
              {ms.map(m => {
                const active = pathname === `/m/${m.id}`, ok = done.includes(m.id)
                return (
                  <Link key={m.id} to={`/m/${m.id}`} onClick={onNavigate} aria-current={active ? 'page' : undefined}
                    className={`flex items-start gap-2 text-[13px] leading-5 py-1.5 px-2 rounded-lg transition-colors ${active ? 'bg-accent-soft text-accent font-semibold' : 'text-muted hover:text-fg hover:bg-panel'}`}>
                    <span className={`mt-1 h-3 w-3 shrink-0 rounded-full border grid place-items-center text-[8px] ${ok ? 'bg-ok border-ok text-white' : 'border-line'}`} aria-label={ok ? 'concluído' : undefined}>{ok ? '✓' : ''}</span>
                    <span>{m.title}</span>
                  </Link>)
              })}
            </div>
          </details>)
      })}
    </>
  )
}

export default function App() {
  const [dark, setDark] = useState(initialDark)
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState(false)
  const done = useDone()
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  const pct = Math.round((done.filter(d => modules.some(m => m.id === d)).length / modules.length) * 100)
  useEffect(() => { document.documentElement.classList.toggle('dark', dark); try { localStorage.setItem('edj25:theme', dark ? 'dark' : 'light') } catch { /* sem storage */ } }, [dark])
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target as HTMLElement).tagName)
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) { e.preventDefault(); setSearch(true) }
    }
    addEventListener('keydown', h); return () => removeEventListener('keydown', h)
  }, [])
  return (
    <div className="min-h-screen flex flex-col">
      <a href="#conteudo" onClick={e => { e.preventDefault(); document.getElementById('conteudo')?.focus() }} className="sr-only focus:not-sr-only focus:fixed focus:z-50 focus:top-2 focus:left-2 btn">Saltar para o conteúdo</a>
      <header className="sticky top-0 z-30 border-b border-line bg-bg/80 backdrop-blur-md">
        <div className="flex items-center gap-2 sm:gap-4 px-3 sm:px-5 h-14">
          <button className="lg:hidden btn !px-2.5" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>☰</button>
          <Link to="/" className="flex items-center gap-2.5 font-bold tracking-tight">
            <span className="h-8 w-8 grid place-items-center rounded-xl text-white text-xs font-mono" style={{ background: 'linear-gradient(135deg,var(--accent),var(--accent-2))' }}>{'{ }'}</span>
            <span className="hidden sm:inline">EDA <span className="text-muted font-medium">· Java 25</span></span>
          </Link>
          <nav className="hidden lg:flex items-center gap-1 ml-4" aria-label="Principal">
            {top.map(([to, l]) => <NavLink key={to} to={to} end className={({ isActive }) => `px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${isActive ? 'bg-accent-soft text-accent' : 'text-muted hover:text-fg'}`}>{l}</NavLink>)}
          </nav>
          <button onClick={() => setSearch(true)} className="ml-auto flex items-center gap-2 h-9 w-full max-w-64 px-3 rounded-xl border border-line bg-surface text-sm text-muted hover:border-accent transition-colors">
            <span aria-hidden>🔍</span><span className="truncate">Pesquisar…</span><kbd className="ml-auto hidden sm:inline text-[10px] font-mono border border-line rounded px-1.5 py-0.5">⌘K</kbd>
          </button>
          <span className="hidden md:flex items-center gap-2 text-xs text-muted" title={`${pct}% dos módulos concluídos`}>
            <span className="h-1.5 w-20 rounded-full bg-line overflow-hidden"><span className="block h-full rounded-full bg-ok transition-all duration-500" style={{ width: `${pct}%` }} /></span>{pct}%
          </span>
          <button className="btn !px-2.5" onClick={() => setDark(!dark)} aria-label={dark ? 'Mudar para tema claro' : 'Mudar para tema escuro'}>{dark ? '☀️' : '🌙'}</button>
        </div>
      </header>
      <div className="flex flex-1 w-full max-w-[100rem] mx-auto">
        {open && <div className="fixed inset-0 z-20 bg-black/40 lg:hidden" onClick={() => setOpen(false)} />}
        <aside className={`${open ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 transition-transform fixed lg:sticky z-20 top-14 left-0 w-72 shrink-0 h-[calc(100vh-3.5rem)] overflow-y-auto border-r border-line bg-bg p-3 lg:self-start`} aria-label="Módulos">
          <Sidebar onNavigate={() => setOpen(false)} />
        </aside>
        <main id="conteudo" tabIndex={-1} className="flex-1 min-w-0 px-4 sm:px-8 py-8 outline-none">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/m/:id" element={<ModulePage />} />
            <Route path="/glossario" element={<Glossary />} />
            <Route path="/playground" element={<Playground />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
      <footer className="text-center text-xs py-5 border-t border-line text-muted">Copyright 2026, Feito por Xavier Francisco</footer>
      {search && <Search onClose={() => setSearch(false)} />}
    </div>
  )
}
