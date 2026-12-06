import { useState } from 'react'
import type { Block } from '../types'
import { Code } from './Code'
import { Rich } from './Rich'
import { snippets } from '../data/snippets'
type I = Extract<Block, { t: 'interview' }>
const lc = { Fácil: 'var(--c-c)', Médio: 'var(--c-d)', Difícil: 'var(--c-b)' }
export function Interview({ b }: { b: I }) {
  const [n, setN] = useState(0)
  const total = b.steps.length
  return (
    <section className="card my-6 overflow-hidden">
      <header className="flex items-center gap-2 px-5 py-3 border-b border-line bg-panel">
        <span aria-hidden>🎤</span><span className="eyebrow">Entrevista</span>
        <span className="font-semibold text-sm">{b.title}</span>
        <span className="ml-auto text-xs font-semibold px-2 py-0.5 rounded-full" style={{ color: lc[b.level], background: `color-mix(in srgb, ${lc[b.level]} 14%, transparent)` }}>{b.level}</span>
      </header>
      <div className="p-5">
        <p className="leading-7"><Rich text={b.statement} /></p>
        <p className="text-xs mt-2 mb-4 text-muted">Tenta resolver antes de abrir os passos. Cada passo mostra o raciocínio, não só o código.</p>
        <ol className="space-y-4">
          {b.steps.slice(0, n).map((s, i) => (
            <li key={i} className="rise flex gap-3">
              <span className="mt-0.5 h-6 w-6 shrink-0 grid place-items-center rounded-full bg-accent-soft text-accent text-xs font-bold">{i + 1}</span>
              <div className="min-w-0 flex-1">
                <div className="font-semibold text-sm">{s.title}</div>
                <p className="text-[0.925rem] leading-6 mt-0.5"><Rich text={s.text} /></p>
                {s.code && <Code code={s.code} />}
                {s.ref && snippets[s.ref] && <Code code={snippets[s.ref].code} title={s.ref} file={snippets[s.ref].file} />}
              </div>
            </li>))}
        </ol>
        {n >= total && (
          <div className="rise text-sm rounded-xl p-4 mt-4 bg-panel">
            <p><b>Complexidade:</b> <Rich text={b.complexity} /></p>
            {b.followups && <><p className="mt-3 font-semibold">Perguntas de seguimento típicas</p><ul className="list-disc ml-5 mt-1 space-y-1">{b.followups.map((f, i) => <li key={i}><Rich text={f} /></li>)}</ul></>}
          </div>)}
        <div className="flex flex-wrap items-center gap-2 mt-4">
          {n < total && <button className="btn btn-primary" onClick={() => setN(n + 1)}>{n === 0 ? 'Mostrar primeiro passo' : 'Próximo passo'}</button>}
          {n < total && <button className="btn" onClick={() => setN(total)}>Mostrar tudo</button>}
          {n > 0 && <button className="btn" onClick={() => setN(0)}>Esconder</button>}
          <span className="ml-auto flex gap-1" aria-label={`${n} de ${total} passos`}>{b.steps.map((_, i) => <i key={i} className={`h-1.5 w-5 rounded-full ${i < n ? 'bg-accent' : 'bg-line'}`} />)}</span>
        </div>
      </div>
    </section>
  )
}
