import { useState } from 'react'
import type { QuizQ } from '../types'
import { Rich } from './Rich'
export function Quiz({ questions }: { questions: QuizQ[] }) {
  const [ans, setAns] = useState<Record<number, number>>({})
  const score = questions.filter((q, i) => ans[i] === q.answer).length
  const answered = Object.keys(ans).length, all = answered === questions.length
  return (
    <section className="card my-8 overflow-hidden">
      <header className="flex items-center gap-2 px-5 py-3 border-b border-line bg-panel">
        <span aria-hidden>🧠</span><span className="font-semibold text-sm">Quiz de verificação</span>
        <span className="ml-auto chip">{answered}/{questions.length}</span>
      </header>
      <div className="p-5 space-y-7">
        {questions.map((q, i) => (
          <div key={i}>
            <p className="font-medium mb-3 leading-6"><span className="text-muted mr-1.5">{i + 1}.</span><Rich text={q.q} /></p>
            <div className="grid gap-2">
              {q.options.map((o, k) => {
                const done = ans[i] !== undefined, right = k === q.answer, picked = ans[i] === k
                const c = done && right ? 'var(--c-c)' : done && picked ? 'var(--c-b)' : null
                return (
                  <button key={k} disabled={done} onClick={() => setAns({ ...ans, [i]: k })}
                    className={`flex items-start gap-3 text-left text-sm rounded-xl border px-3.5 py-2.5 transition-colors ${done ? '' : 'hover:border-accent hover:bg-accent-soft'}`}
                    style={{ borderColor: c ?? 'var(--border)', background: c ? `color-mix(in srgb, ${c} 12%, transparent)` : undefined, opacity: done && !c ? 0.6 : 1 }}>
                    <span className="mt-px h-5 w-5 shrink-0 grid place-items-center rounded-full border text-[11px] font-bold" style={{ borderColor: c ?? 'var(--border)', color: c ?? 'var(--muted)' }}>{done && right ? '✓' : done && picked ? '✕' : 'ABCDEF'[k]}</span>
                    <span><Rich text={o} /></span>
                  </button>)
              })}
            </div>
            {ans[i] !== undefined && <p className="rise text-sm mt-3 rounded-xl px-4 py-3 bg-panel leading-6"><b style={{ color: ans[i] === q.answer ? 'var(--c-c)' : 'var(--c-b)' }}>{ans[i] === q.answer ? 'Certo. ' : 'Não é essa. '}</b><Rich text={q.why} /></p>}
          </div>
        ))}
        {all && (
          <div className="rise flex items-center gap-3 rounded-xl px-4 py-3 bg-accent-soft">
            <span className="text-2xl" aria-hidden>{score === questions.length ? '🏆' : score >= questions.length / 2 ? '👍' : '📖'}</span>
            <span className="font-semibold">Resultado: {score}/{questions.length}</span>
            <button className="btn ml-auto" onClick={() => setAns({})}>Repetir</button>
          </div>)}
      </div>
    </section>
  )
}
