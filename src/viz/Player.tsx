import { useEffect, useMemo, useState } from 'react'
import { makeFrames } from './algos'
import type { ArrayDef, Cls, Frame, RingDef, TableDef, TNode, VizVariant } from './types'

const col = (c?: Cls) => (c ? `var(--c-${c})` : 'var(--c-n)')
const LEGEND = [['a', 'activo / em comparação'], ['b', 'escrita / actual'], ['c', 'concluído'], ['d', 'fronteira'], ['e', 'ignorado']] as const

function ArrayView({ d }: { d: ArrayDef }) {
  return (
    <div className="mb-3">
      {d.label && <div className="text-xs mb-1" style={{ color: 'var(--muted)' }}>{d.label}</div>}
      <div className="flex flex-wrap gap-1">
        {d.cells.length === 0 && <span className="text-xs" style={{ color: 'var(--muted)' }}>(vazio)</span>}
        {d.cells.map((v, i) => (
          <div key={i} className="flex flex-col items-center">
            <div className="min-w-10 h-10 px-2 grid place-items-center rounded-lg border font-mono text-sm transition-colors duration-200"
              style={{ background: col(d.mark?.[i]), borderColor: 'var(--border)', color: d.mark?.[i] ? '#fff' : 'var(--fg)' }}>{String(v)}</div>
            {d.idx && <span className="text-[10px]" style={{ color: 'var(--muted)' }}>{i}</span>}
          </div>
        ))}
      </div>
    </div>
  )
}

interface P { n: TNode; x: number; y: number }
function layout(root: TNode) {
  const out: P[] = [], edges: [P, P][] = []; let next = 0, maxD = 0
  const rec = (n: TNode, d: number): P => {
    maxD = Math.max(maxD, d)
    const kids = n.kids.filter(Boolean) as TNode[]
    const ps = kids.map(k => rec(k, d + 1))
    const x = ps.length ? (ps[0].x + ps[ps.length - 1].x) / 2 : next++
    const p = { n, x, y: d }
    out.push(p); ps.forEach(c => edges.push([p, c]))
    return p
  }
  rec(root, 0)
  return { out, edges, w: Math.max(next, 1), h: maxD + 1 }
}
function TreeView({ root }: { root: TNode }) {
  const L = useMemo(() => layout(root), [root])
  const dx = 48, dy = 62, W = L.w * dx + 24, H = L.h * dy + 12
  const X = (p: P) => p.x * dx + 28, Y = (p: P) => p.y * dy + 30
  return (
    <div className="overflow-x-auto">
      <svg width={Math.max(W, 280)} height={H} className="mx-auto block">
        {L.edges.filter(([a]) => !a.n.hidden).map(([a, b], i) => <line key={i} x1={X(a)} y1={Y(a)} x2={X(b)} y2={Y(b)} stroke="var(--border)" strokeWidth={1.5} />)}
        {L.out.filter(p => !p.n.hidden).map((p, i) => (
          <g key={i}>
            <circle cx={X(p)} cy={Y(p)} r={18} fill={col(p.n.cls)} stroke="var(--border)" strokeWidth={1.5} style={{ transition: 'fill .2s' }} />
            <text x={X(p)} y={Y(p) + 4} textAnchor="middle" fontSize={12} fontFamily="monospace" fill={p.n.cls ? '#fff' : 'var(--fg)'}>{p.n.label}</text>
            {p.n.sub && <text x={X(p)} y={Y(p) + 33} textAnchor="middle" fontSize={9} fill="var(--muted)">{p.n.sub}</text>}
          </g>
        ))}
      </svg>
    </div>
  )
}

function GraphView({ g }: { g: NonNullable<Frame['graph']> }) {
  const by = Object.fromEntries(g.nodes.map(n => [n.id, n]))
  return (
    <svg viewBox="0 0 560 260" className="w-full max-w-xl mx-auto block">
      {g.edges.map((e, i) => {
        const a = by[e.a], b = by[e.b]
        return (
          <g key={i}>
            <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={e.cls ? col(e.cls) : 'var(--border)'} strokeWidth={e.cls ? 4 : 2} />
            <rect x={(a.x + b.x) / 2 - 9} y={(a.y + b.y) / 2 - 9} width={18} height={16} rx={3} fill="var(--bg)" />
            <text x={(a.x + b.x) / 2} y={(a.y + b.y) / 2 + 4} textAnchor="middle" fontSize={11} fill="var(--muted)">{e.w}</text>
          </g>
        )
      })}
      {g.nodes.map(n => (
        <g key={n.id}>
          <circle cx={n.x} cy={n.y} r={20} fill={col(n.cls)} stroke="var(--border)" strokeWidth={2} />
          <text x={n.x} y={n.y + 5} textAnchor="middle" fontSize={14} fontWeight={600} fill={n.cls ? '#fff' : 'var(--fg)'}>{n.id}</text>
          {n.sub && <text x={n.x} y={n.y - 26} textAnchor="middle" fontSize={11} fontFamily="monospace" fill="var(--fg)">{n.sub}</text>}
        </g>
      ))}
    </svg>
  )
}

function TableView({ t }: { t: TableDef }) {
  return (
    <div className="overflow-x-auto">
      <table className="text-xs font-mono mx-auto border-collapse">
        {t.head && <thead><tr>{t.rowHead && <th />}{t.head.map((h, i) => <th key={i} className="px-2 py-1" style={{ color: 'var(--muted)' }}>{h}</th>)}</tr></thead>}
        <tbody>
          {t.rows.map((r, ri) => (
            <tr key={ri}>
              {t.rowHead && <th className="px-2 text-left whitespace-nowrap" style={{ color: 'var(--muted)' }}>{t.rowHead[ri]}</th>}
              {r.map((v, ci) => {
                const c = t.mark?.[`${ri},${ci}`]
                return <td key={ci} className="px-2 py-1 border text-center min-w-8 transition-colors" style={{ borderColor: 'var(--border)', background: col(c), color: c ? '#fff' : 'var(--fg)' }}>{String(v)}</td>
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function RingView({ r }: { r: RingDef }) {
  const C = 150, R = 110
  const pt = (pos: number, rad: number) => { const a = (pos / 360) * 2 * Math.PI - Math.PI / 2; return [C + rad * Math.cos(a), C + rad * Math.sin(a)] }
  return (
    <svg viewBox="0 0 300 300" className="w-full max-w-xs mx-auto block">
      <circle cx={C} cy={C} r={R} fill="none" stroke="var(--border)" strokeWidth={2} />
      {r.keys.map((k, i) => { const [x, y] = pt(k.pos, R - 16); return <circle key={i} cx={x} cy={y} r={k.moved ? 6 : 4} fill={col(k.cls)} stroke={k.moved ? 'var(--fg)' : 'none'} strokeWidth={2} /> })}
      {r.nodes.map((n, i) => { const [x, y] = pt(n.pos, R); const [tx, ty] = pt(n.pos, R + 20); return (
        <g key={i}><circle cx={x} cy={y} r={9} fill={col(n.cls)} stroke="var(--border)" /><text x={tx} y={ty + 3} textAnchor="middle" fontSize={9} fill="var(--fg)">{n.label}</text></g>
      ) })}
    </svg>
  )
}

export function FrameView({ f }: { f: Frame }) {
  return (
    <div>
      {f.arrays?.map((a, i) => <ArrayView key={i} d={a} />)}
      {f.tree && <TreeView root={f.tree} />}
      {f.graph && <GraphView g={f.graph} />}
      {f.table && <TableView t={f.table} />}
      {f.ring && <RingView r={f.ring} />}
    </div>
  )
}

export function Visualizer({ title, caption, variants }: { title: string; caption?: string; variants: VizVariant[] }) {
  const [vi, setVi] = useState(0)
  const [i, setI] = useState(0)
  const [play, setPlay] = useState(false)
  const [speed, setSpeed] = useState(900)
  const v = variants[vi]
  const frames = useMemo(() => makeFrames(v.kind, v.input), [v.kind, v.input])
  const last = frames.length - 1
  const cur = Math.min(i, last)
  useEffect(() => { setI(0); setPlay(false) }, [vi])
  useEffect(() => {
    if (!play) return
    if (i >= last) { setPlay(false); return }
    const t = setTimeout(() => setI(x => Math.min(x + 1, last)), speed)
    return () => clearTimeout(t)
  }, [play, i, last, speed])
  const btn = 'btn !px-2.5'
  return (
    <figure className="card my-6 overflow-hidden">
      <figcaption className="flex flex-wrap items-center gap-2 px-5 py-3 border-b border-line bg-panel">
        <span aria-hidden>▶️</span><span className="font-semibold text-sm mr-2">{title}</span>
        {variants.length > 1 && (
          <span className="flex flex-wrap gap-1 rounded-xl bg-bg p-1 border border-line">
            {variants.map((x, k) => <button key={k} onClick={() => setVi(k)} aria-pressed={k === vi} className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${k === vi ? 'bg-accent text-on-accent' : 'text-muted hover:text-fg'}`}>{x.label}</button>)}
          </span>)}
      </figcaption>
      <div className="p-5">
        <div className="min-h-36 grid items-center"><FrameView f={frames[cur]} /></div>
        <p className="mt-4 text-sm rounded-xl px-4 py-3 bg-panel flex gap-3 leading-6" aria-live="polite">
          <span className="font-mono text-xs text-muted whitespace-nowrap pt-0.5">{cur + 1}/{frames.length}</span><span>{frames[cur].note}</span>
        </p>
        <input type="range" aria-label="Passo" className="w-full mt-3 accent-(--accent)" min={0} max={last} value={cur} onChange={e => { setPlay(false); setI(Number(e.target.value)) }} />
        <div className="flex flex-wrap items-center gap-2 mt-2">
          <button className={btn} onClick={() => { setI(0); setPlay(false) }} aria-label="Início">⏮</button>
          <button className={btn} disabled={cur === 0} onClick={() => { setPlay(false); setI(cur - 1) }} aria-label="Passo atrás">◀</button>
          <button className="btn btn-primary min-w-28" onClick={() => { if (cur >= last) setI(0); setPlay(!play) }}>{play ? '⏸ Pausa' : cur >= last ? '↺ Repetir' : '▶ Executar'}</button>
          <button className={btn} disabled={cur === last} onClick={() => { setPlay(false); setI(cur + 1) }} aria-label="Passo à frente">▶</button>
          <button className={btn} onClick={() => { setPlay(false); setI(last) }} aria-label="Fim">⏭</button>
          <label className="text-xs ml-auto flex items-center gap-2 text-muted">velocidade
            <input type="range" className="w-24 accent-(--accent)" min={150} max={1800} step={50} value={1950 - speed} onChange={e => setSpeed(1950 - Number(e.target.value))} />
          </label>
        </div>
        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted">
          {LEGEND.map(([c, l]) => <span key={c} className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-sm" style={{ background: `var(--c-${c})` }} />{l}</span>)}
        </div>
        {caption && <p className="mt-3 text-xs text-muted leading-5">{caption}</p>}
      </div>
    </figure>
  )
}
