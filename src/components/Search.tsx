import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { modules } from '../content'
import { glossario } from '../content/glossario'

/** Sem acentos nem maiúsculas, para «arvore» encontrar «Árvore». */
export const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

interface Item { kind: string; icon: string; title: string; sub: string; to: string; hay: string }
const items: Item[] = [
  { kind: 'Página', icon: '🧪', title: 'Playground', sub: 'Experimenta os algoritmos com os teus dados', to: '/playground', hay: 'playground experimentar visualizador' },
  { kind: 'Página', icon: '📖', title: 'Glossário', sub: 'Todos os termos, com ligação aos módulos', to: '/glossario', hay: 'glossario termos definicoes' },
  ...modules.map(m => ({ kind: 'Módulo', icon: m.icon, title: m.title, sub: m.summary, to: `/m/${m.id}`, hay: norm(`${m.title} ${m.summary} ${m.blocks.map(b => (b.t === 'h' ? b.text : b.t === 'interview' || b.t === 'usecase' ? b.title : '')).join(' ')}`) })),
  ...glossario.map(g => ({ kind: 'Termo', icon: '🔖', title: g.termo, sub: g.def.replace(/[`*]/g, ''), to: `/glossario?q=${encodeURIComponent(g.termo)}`, hay: norm(`${g.termo} ${g.alias ?? ''}`) })),
]

export function Search({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const [q, setQ] = useState('')
  const [sel, setSel] = useState(0)
  const nav = useNavigate()
  useEffect(() => { ref.current?.showModal() }, [])
  const hits = useMemo(() => {
    const words = norm(q).split(/\s+/).filter(Boolean)
    return (words.length ? items.filter(it => words.every(w => it.hay.includes(w) || norm(it.title).includes(w))) : items.filter(it => it.kind !== 'Termo')).slice(0, 40)
  }, [q])
  const go = (it?: Item) => { if (it) { nav(it.to); onClose() } }
  return (
    <dialog ref={ref} className="palette" onClose={onClose} onClick={e => { if (e.target === ref.current) onClose() }} aria-label="Pesquisar">
      <div className="flex items-center gap-3 px-4 border-b border-line">
        <span aria-hidden>🔍</span>
        <input autoFocus value={q} placeholder="Pesquisar módulos, secções e termos…" className="flex-1 h-13 bg-transparent outline-none text-[15px]"
          onChange={e => { setQ(e.target.value); setSel(0) }}
          onKeyDown={e => {
            if (e.key === 'ArrowDown') { e.preventDefault(); setSel(s => Math.min(s + 1, hits.length - 1)) }
            else if (e.key === 'ArrowUp') { e.preventDefault(); setSel(s => Math.max(s - 1, 0)) }
            else if (e.key === 'Enter') go(hits[sel])
          }} />
        <kbd className="text-[10px] font-mono border border-line rounded px-1.5 py-0.5 text-muted">esc</kbd>
      </div>
      <ul className="overflow-y-auto p-2" role="listbox">
        {hits.length === 0 && <li className="px-3 py-8 text-center text-sm text-muted">Nada encontrado para «{q}».</li>}
        {hits.map((it, i) => (
          <li key={it.to} role="option" aria-selected={i === sel} ref={el => { if (i === sel) el?.scrollIntoView({ block: 'nearest' }) }}
            onMouseMove={() => setSel(i)} onClick={() => go(it)}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer ${i === sel ? 'bg-accent-soft' : ''}`}>
            <span className="h-8 w-8 shrink-0 grid place-items-center rounded-lg bg-panel" aria-hidden>{it.icon}</span>
            <span className="min-w-0 flex-1"><span className="block text-sm font-medium truncate">{it.title}</span><span className="block text-xs text-muted truncate">{it.sub}</span></span>
            <span className="chip shrink-0">{it.kind}</span>
          </li>))}
      </ul>
      <div className="flex gap-4 px-4 py-2 border-t border-line text-[11px] text-muted"><span>↑↓ navegar</span><span>↵ abrir</span><span>esc fechar</span></div>
    </dialog>
  )
}
