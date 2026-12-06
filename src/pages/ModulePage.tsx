import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { Blocks, tocOf } from '../components/Blocks'
import { modules } from '../content'
import { glossario } from '../content/glossario'
import { setLastVisited, toggleDone, useDone } from '../lib/progress'

export function ModulePage() {
  const { id } = useParams()
  const done = useDone()
  const idx = modules.findIndex(m => m.id === id)
  const m = modules[idx]
  const toc = useMemo(() => (m ? tocOf(m.blocks) : []), [m])
  const [active, setActive] = useState('')
  const bar = useRef<HTMLDivElement>(null)

  useEffect(() => { window.scrollTo(0, 0); if (id) setLastVisited(id) }, [id])
  useEffect(() => {
    const onScroll = () => { const h = document.documentElement; if (bar.current) bar.current.style.width = `${(h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)) * 100}%` }
    addEventListener('scroll', onScroll, { passive: true }); onScroll()
    // Secção activa = a última cujo topo já passou a faixa superior do ecrã
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setActive(e.target.id) }), { rootMargin: '-80px 0px -65% 0px' })
    toc.forEach(t => { const el = document.getElementById(t.id); if (el) io.observe(el) })
    return () => { removeEventListener('scroll', onScroll); io.disconnect() }
  }, [toc])

  if (!m) return <Navigate to="/" replace />
  const prev = modules[idx - 1], next = modules[idx + 1], ok = done.includes(m.id)
  const termos = glossario.filter(g => g.mod.includes(m.id))
  const n = (b: string) => m.blocks.filter(x => x.t === b).length
  return (
    <div className="flex gap-10 justify-center">
      <div ref={bar} className="fixed top-14 left-0 z-30 h-0.5 bg-accent" aria-hidden />
      <article className="min-w-0 w-full max-w-3xl">
        <nav className="text-xs text-muted flex flex-wrap items-center gap-1.5" aria-label="Localização">
          <Link to="/" className="hover:text-accent">Módulos</Link><span aria-hidden>/</span><span>{m.part}</span>
        </nav>
        <header className="mt-4 flex gap-4 items-start rise">
          <span className="hidden sm:grid h-16 w-16 shrink-0 place-items-center rounded-2xl card text-3xl" aria-hidden>{m.icon}</span>
          <div className="min-w-0">
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">{m.title}</h1>
            <p className="mt-2 text-lg text-muted leading-7">{m.summary}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="chip">Módulo {idx + 1} de {modules.length}</span>
              <span className="chip">⏱ ~{m.minutes} min</span>
              {n('viz') > 0 && <span className="chip">▶️ {n('viz')} {n('viz') > 1 ? 'visualizações' : 'visualização'}</span>}
              {n('interview') > 0 && <span className="chip">🎤 {n('interview')} entrevista{n('interview') > 1 ? 's' : ''}</span>}
              {ok && <span className="chip !text-ok">✓ concluído</span>}
            </div>
          </div>
        </header>

        {toc.length > 0 && (
          <details className="xl:hidden card mt-6 px-4 py-3 text-sm">
            <summary className="font-semibold">Nesta página</summary>
            <Toc toc={toc} active={active} />
          </details>)}

        <div className="mt-6"><Blocks key={m.id} blocks={m.blocks} /></div>

        {termos.length > 0 && (
          <section className="mt-10">
            <h3 className="eyebrow mb-3">Termos deste módulo no glossário</h3>
            <div className="flex flex-wrap gap-2">{termos.map(g => <Link key={g.termo} to={`/glossario?q=${encodeURIComponent(g.termo)}`} title={g.def.replace(/[`*]/g, '')} className="chip hover:!border-accent hover:!text-accent">{g.termo}</Link>)}</div>
          </section>)}

        <div className="card mt-10 p-5 flex flex-wrap items-center gap-4" style={ok ? { borderColor: 'var(--c-c)' } : undefined}>
          <div className="flex-1 min-w-48"><div className="font-semibold">{ok ? 'Módulo concluído 🎉' : 'Terminaste este módulo?'}</div><div className="text-sm text-muted">{ok ? 'Podes desmarcar se quiseres rever.' : 'Marca-o para acompanhar o teu progresso.'}</div></div>
          <button onClick={() => toggleDone(m.id)} className={ok ? 'btn' : 'btn btn-primary'}>{ok ? '✓ Concluído' : 'Marcar como concluído'}</button>
        </div>

        <nav className="mt-4 grid gap-3 sm:grid-cols-2" aria-label="Módulo anterior e seguinte">
          {prev ? <Link to={`/m/${prev.id}`} className="card p-4 hover:border-accent transition-colors"><span className="eyebrow">← Anterior</span><span className="block font-semibold mt-1">{prev.icon} {prev.title}</span></Link> : <span />}
          {next && <Link to={`/m/${next.id}`} className="card p-4 text-right hover:border-accent transition-colors"><span className="eyebrow">Seguinte →</span><span className="block font-semibold mt-1">{next.title} {next.icon}</span></Link>}
        </nav>
      </article>

      {toc.length > 0 && (
        <aside className="hidden xl:block w-60 shrink-0 text-sm" aria-label="Nesta página">
          <div className="sticky top-22 max-h-[calc(100vh-7rem)] overflow-y-auto">
            <div className="eyebrow mb-2">Nesta página</div>
            <Toc toc={toc} active={active} />
          </div>
        </aside>)}
    </div>
  )
}

function Toc({ toc, active }: { toc: ReturnType<typeof tocOf>; active: string }) {
  return (
    <ul className="mt-2 border-l border-line">
      {toc.map(t => (
        <li key={t.id}>
          {/* botão e não <a href="#…">: o hash pertence ao HashRouter */}
          <button onClick={() => document.getElementById(t.id)?.scrollIntoView()} aria-current={active === t.id ? 'location' : undefined}
            className={`block w-full text-left -ml-px border-l-2 py-1.5 leading-5 transition-colors ${t.sub ? 'pl-6 text-xs' : 'pl-3 text-[13px]'} ${active === t.id ? 'border-accent text-accent font-medium' : 'border-transparent text-muted hover:text-fg'}`}>{t.label}</button>
        </li>))}
    </ul>
  )
}
