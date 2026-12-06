import type { Block } from '../types'
import { Visualizer } from '../viz/Player'
import { BigO } from './BigO'
import { Code } from './Code'
import { Interview } from './Interview'
import { Quiz } from './Quiz'
import { Rich } from './Rich'
import { snippets } from '../data/snippets'

const tone = { info: ['Nota', 'var(--c-a)', 'ℹ️'], trap: ['Armadilha', 'var(--c-b)', '⚠️'], tip: ['Boa prática', 'var(--c-c)', '✅'], real: ['Mundo real', 'var(--c-d)', '🌍'] } as const

/** Entradas do índice "Nesta página": os ids batem com os `id` postos em Blocks. */
export function tocOf(blocks: Block[]) {
  return blocks.flatMap((b, i) => {
    const label = b.t === 'h' ? b.text : b.t === 'usecase' ? `Caso real: ${b.title}` : b.t === 'interview' ? `Entrevista: ${b.title}` : b.t === 'quiz' ? 'Quiz de verificação' : b.t === 'sources' ? 'Fontes' : null
    return label ? [{ id: `b-${i}`, label, sub: b.t !== 'h' }] : []
  })
}

export function Blocks({ blocks }: { blocks: Block[] }) {
  return <>{blocks.map((b, i) => <div key={i} id={`b-${i}`} className="scroll-mt-20"><One b={b} /></div>)}</>
}

function One({ b }: { b: Block }) {
  switch (b.t) {
    case 'p': return <p className="my-4 leading-7"><Rich text={b.text} /></p>
    case 'h': return <h2 className="text-2xl font-bold tracking-tight mt-12 mb-3 flex items-center gap-3"><span className="h-6 w-1 rounded-full bg-accent" />{b.text}</h2>
    case 'list': return <ul className="my-4 space-y-2">{b.items.map((x, i) => <li key={i} className="flex gap-3 leading-7"><span className="mt-[0.7rem] h-1.5 w-1.5 shrink-0 rounded-full bg-accent" /><span><Rich text={x} /></span></li>)}</ul>
    case 'code': return <Code code={b.code} title={b.title} />
    case 'src': { const sn = snippets[b.ref]; return sn ? <Code code={sn.code} title={b.title ?? b.ref} file={sn.file} /> : <p className="text-bad">snippet em falta: {b.ref}</p> }
    case 'callout': return (
      <aside className="my-5 rounded-xl border px-4 py-3.5" style={{ borderColor: `color-mix(in srgb, ${tone[b.tone][1]} 35%, var(--border))`, background: `color-mix(in srgb, ${tone[b.tone][1]} 7%, var(--surface))` }}>
        <div className="text-xs font-bold uppercase tracking-wider mb-1.5 flex items-center gap-2" style={{ color: tone[b.tone][1] }}><span aria-hidden>{tone[b.tone][2]}</span>{tone[b.tone][0]} · {b.title}</div>
        <p className="text-[0.925rem] leading-6"><Rich text={b.text} /></p>
      </aside>)
    case 'complexity': return (
      <div className="my-5">
        {b.title && <div className="text-sm font-semibold mb-2">{b.title}</div>}
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="bg-panel text-left">{(b.head ?? ['Operação', 'Médio', 'Pior caso', 'Nota']).map(h => <th key={h} className="eyebrow px-3 py-2.5 whitespace-nowrap">{h}</th>)}</tr></thead>
            <tbody>{b.rows.map((r, i) => (
              <tr key={i} className="border-t border-line align-top">
                <td className="px-3 py-2"><Rich text={r.op} /></td>
                <td className={`px-3 py-2 font-mono text-accent ${b.head ? '' : 'whitespace-nowrap'}`}><Rich text={r.avg} /></td>
                <td className={`px-3 py-2 font-mono ${b.head ? '' : 'whitespace-nowrap'}`}><Rich text={r.worst} /></td>
                <td className="px-3 py-2 text-xs text-muted"><Rich text={r.note ?? ''} /></td>
              </tr>))}</tbody>
          </table>
        </div>
      </div>)
    case 'viz': return <Visualizer title={b.title} caption={b.caption} variants={b.variants} />
    case 'bigo': return <BigO />
    case 'usecase': return (
      <section className="card my-6 overflow-hidden">
        <header className="px-5 py-3 border-b border-line flex items-center gap-2" style={{ background: 'color-mix(in srgb, var(--c-d) 9%, var(--surface))' }}>
          <span aria-hidden>🏙️</span><span className="eyebrow" style={{ color: 'var(--c-d)' }}>Caso real</span><span className="font-semibold text-sm">{b.title}</span>
        </header>
        <dl className="p-5 grid gap-3 text-[0.925rem] leading-6 sm:grid-cols-[7rem_1fr]">
          <dt className="eyebrow sm:pt-1">Contexto</dt><dd><Rich text={b.context} /></dd>
          <dt className="eyebrow sm:pt-1">Problema</dt><dd><Rich text={b.problem} /></dd>
          <dt className="eyebrow sm:pt-1">Solução</dt><dd><Rich text={b.solution} /></dd>
          <dt className="eyebrow sm:pt-1">Rejeitado</dt><dd><ul className="space-y-1">{b.rejected.map((r, i) => <li key={i} className="flex gap-2"><span className="text-bad" aria-hidden>✕</span><span><Rich text={r} /></span></li>)}</ul></dd>
          {b.result && <><dt className="eyebrow sm:pt-1">Resultado</dt><dd className="font-medium"><Rich text={b.result} /></dd></>}
        </dl>
      </section>)
    case 'interview': return <Interview b={b} />
    case 'quiz': return <Quiz questions={b.questions} />
    case 'sources': return (
      <section className="mt-12 pt-6 border-t border-line text-sm">
        <h3 className="eyebrow mb-3">Fontes</h3>
        <ul className="space-y-1.5">{b.items.map((s, i) => <li key={i}><a className="text-accent hover:underline" href={s.url} target="_blank" rel="noreferrer">{s.label} ↗</a></li>)}</ul>
      </section>)
  }
}
