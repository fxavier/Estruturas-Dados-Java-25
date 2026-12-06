import { Link } from 'react-router-dom'
import { modules, parts } from '../content'
import { glossario } from '../content/glossario'
import { lastVisited, useDone } from '../lib/progress'

const count = (t: string) => modules.reduce((s, m) => s + m.blocks.filter(b => b.t === t).length, 0)
const stats: [string | number, string][] = [
  [modules.length, 'módulos'],
  [count('viz'), 'visualizadores'],
  [count('interview'), 'exercícios de entrevista'],
  [modules.reduce((s, m) => s + m.blocks.reduce((q, b) => q + (b.t === 'quiz' ? b.questions.length : 0), 0), 0), 'perguntas de quiz'],
  [`${Math.round(modules.reduce((s, m) => s + m.minutes, 0) / 60)} h`, 'de conteúdo'],
]

export function Home() {
  const done = useDone()
  const nDone = modules.filter(m => done.includes(m.id)).length
  const last = modules.find(m => m.id === lastVisited())
  const next = (last && !done.includes(last.id) ? last : modules.find(m => !done.includes(m.id))) ?? modules[0]
  return (
    <div className="max-w-6xl mx-auto">
      <section className="hero card p-6 sm:p-10 rise">
        <span className="chip">Tutorial interactivo · Java 25</span>
        <h1 className="mt-4 text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.08]">Estruturas de Dados e <span className="grad-text">Algoritmos</span></h1>
        <p className="mt-4 max-w-2xl text-lg text-muted leading-8">Dos fundamentos às estruturas de sistemas distribuídos: implementação testada em Java 25, visualizações passo a passo, casos reais e problemas de entrevista com o raciocínio até à solução. Fio condutor: um marketplace de entregas em Maputo.</p>
        <div className="mt-7 flex flex-wrap items-center gap-3">
          <Link to={`/m/${next.id}`} className="btn btn-primary !px-5 !py-2.5 !text-base">{nDone || last ? 'Continuar' : 'Começar'}: {next.title} →</Link>
          <Link to="/playground" className="btn !px-4 !py-2.5">🧪 Playground</Link>
          <Link to="/glossario" className="btn !px-4 !py-2.5">📖 Glossário</Link>
        </div>
        <div className="mt-8 max-w-md">
          <div className="flex justify-between text-xs text-muted mb-1.5"><span>O teu progresso</span><span className="font-mono">{nDone}/{modules.length}</span></div>
          <div className="h-2 rounded-full bg-line overflow-hidden"><div className="h-full rounded-full transition-all duration-500" style={{ width: `${(nDone / modules.length) * 100}%`, background: 'linear-gradient(90deg,var(--accent),var(--c-c))' }} /></div>
        </div>
      </section>

      <dl className="mt-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {stats.map(([n, l]) => <div key={l} className="card px-4 py-3.5"><dt className="sr-only">{l}</dt><dd className="text-2xl font-bold tracking-tight">{n}</dd><div className="text-xs text-muted">{l}</div></div>)}
      </dl>

      {parts.map(p => {
        const ms = modules.filter(m => m.part === p), [num, name] = p.split(' · ')
        return (
          <section key={p} className="mt-12">
            <div className="flex items-baseline gap-3 mb-4">
              <span className="eyebrow text-accent!">{num}</span>
              <h2 className="text-xl font-bold tracking-tight">{name ?? p}</h2>
              <span className="ml-auto text-xs text-muted font-mono">{ms.filter(m => done.includes(m.id)).length}/{ms.length}</span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {ms.map(m => {
                const ok = done.includes(m.id)
                return (
                  <Link key={m.id} to={`/m/${m.id}`} className="card group p-4 flex gap-3.5 transition-all hover:-translate-y-0.5 hover:border-accent">
                    <span className="h-11 w-11 shrink-0 grid place-items-center rounded-xl bg-panel text-xl" aria-hidden>{m.icon}</span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2 text-[11px] text-muted font-mono"><span>{String(modules.indexOf(m) + 1).padStart(2, '0')}</span><span>·</span><span>{m.minutes} min</span>{ok && <span className="ml-auto text-ok font-sans font-semibold">✓ concluído</span>}</span>
                      <span className="block font-semibold leading-snug mt-0.5 group-hover:text-accent transition-colors">{m.title}</span>
                      <span className="block text-xs text-muted mt-1 leading-5">{m.summary}</span>
                    </span>
                  </Link>)
              })}
            </div>
          </section>)
      })}
      <p className="mt-12 text-center text-sm text-muted">Dúvida num termo? O <Link to="/glossario" className="text-accent hover:underline">glossário</Link> tem {glossario.length} definições ligadas aos módulos. Prime <kbd className="font-mono text-xs border border-line rounded px-1">/</kbd> para pesquisar em qualquer página.</p>
    </div>
  )
}
