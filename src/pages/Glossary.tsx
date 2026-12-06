import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Rich } from '../components/Rich'
import { norm } from '../components/Search'
import { modules } from '../content'
import { glossario, type Cat } from '../content/glossario'

const cats = [...new Set(glossario.map(g => g.cat))]
const sorted = [...glossario].sort((a, b) => a.termo.localeCompare(b.termo, 'pt'))
const letter = (t: string) => { const c = norm(t)[0].toUpperCase(); return /[A-Z]/.test(c) ? c : '#' }
const byId = Object.fromEntries(modules.map(m => [m.id, m]))

export function Glossary() {
  const [sp, setSp] = useSearchParams()
  const q = sp.get('q') ?? ''
  const [cat, setCat] = useState<Cat | null>(null)
  const hits = useMemo(() => { const w = norm(q); return sorted.filter(g => (!cat || g.cat === cat) && (!w || norm(`${g.termo} ${g.alias ?? ''} ${g.def}`).includes(w))) }, [q, cat])
  const letters = [...new Set(hits.map(g => letter(g.termo)))]
  return (
    <div className="max-w-4xl mx-auto">
      <span className="eyebrow">Referência</span>
      <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mt-1">Glossário</h1>
      <p className="mt-2 text-lg text-muted">{glossario.length} termos explicados em poucas linhas, cada um ligado aos módulos onde é tratado a fundo.</p>

      <div className="sticky top-14 z-10 -mx-4 px-4 sm:-mx-8 sm:px-8 py-3 mt-5 bg-bg/90 backdrop-blur-md border-b border-line">
        <input className="field" type="search" placeholder="Filtrar termos… (ex.: amortizado, heap, hash)" value={q} onChange={e => setSp(e.target.value ? { q: e.target.value } : {}, { replace: true })} aria-label="Filtrar termos" />
        <div className="flex flex-wrap gap-1.5 mt-2.5">
          {[null, ...cats].map(c => <button key={c ?? 'todas'} onClick={() => setCat(c)} aria-pressed={cat === c} className={`chip transition-colors ${cat === c ? '!bg-accent !text-on-accent !border-transparent' : 'hover:!text-fg'}`}>{c ?? 'Todas'}</button>)}
          <span className="ml-auto hidden md:flex gap-0.5 text-xs font-mono">
            {letters.map(l => <button key={l} className="h-6 w-6 rounded-md text-muted hover:bg-accent-soft hover:text-accent" onClick={() => document.getElementById(`l-${l}`)?.scrollIntoView()}>{l}</button>)}
          </span>
        </div>
      </div>

      {hits.length === 0 && <p className="card mt-8 p-8 text-center text-muted">Nenhum termo corresponde a «{q}». <button className="text-accent hover:underline" onClick={() => { setSp({}, { replace: true }); setCat(null) }}>Limpar filtros</button></p>}

      {letters.map(l => (
        <section key={l} id={`l-${l}`} className="mt-8 scroll-mt-40">
          <h2 className="text-sm font-mono font-bold text-accent mb-2">{l}</h2>
          <dl className="grid gap-3">
            {hits.filter(g => letter(g.termo) === l).map(g => (
              <div key={g.termo} className="card p-4 sm:p-5">
                <dt className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="text-lg font-bold tracking-tight">{g.termo}</span>
                  {g.alias && <span className="text-sm text-muted italic">{g.alias}</span>}
                  <span className="chip ml-auto">{g.cat}</span>
                </dt>
                <dd className="mt-2 leading-7"><Rich text={g.def} />
                  <div className="mt-3 flex flex-wrap gap-2">
                    {g.mod.map(id => byId[id] && <Link key={id} to={`/m/${id}`} className="text-xs rounded-lg px-2.5 py-1 bg-accent-soft text-accent hover:underline">{byId[id].icon} {byId[id].title} →</Link>)}
                  </div>
                </dd>
              </div>))}
          </dl>
        </section>))}
    </div>
  )
}
