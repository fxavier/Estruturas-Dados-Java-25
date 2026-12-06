import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { modules } from '../content'
import { makeFrames } from '../viz/algos'
import { Visualizer } from '../viz/Player'
import type { VizKind } from '../viz/types'

interface Algo { kind: VizKind; label: string; hint: string; input?: string } // input: valores por omissão, se aceitar dados teus
const groups: [string, Algo[]][] = [
  ['Ordenação', [
    { kind: 'sort-bubble', label: 'Bubble sort', hint: 'Troca vizinhos fora de ordem. O(n²); bom para ver porque é que não se usa.', input: '38,27,43,3,9,82,10' },
    { kind: 'sort-insertion', label: 'Insertion sort', hint: 'Insere cada elemento na parte já ordenada. Experimenta um array quase ordenado.', input: '38,27,43,3,9,82,10' },
    { kind: 'sort-merge', label: 'Merge sort', hint: 'Divide ao meio e funde. O(n log n) sempre, estável.', input: '38,27,43,3,9,82,10' },
    { kind: 'sort-quick', label: 'Quicksort', hint: 'Particiona em torno de um pivô. Experimenta um array já ordenado para ver o pior caso.', input: '38,27,43,3,9,82,10' },
  ]],
  ['Pesquisa', [
    { kind: 'binsearch', label: 'Pesquisa binária', hint: 'Os valores são ordenados primeiro; procura-se o que fica a 80% do array.', input: '2,5,8,12,16,23,38,56,72,91' },
  ]],
  ['Árvores e heaps', [
    { kind: 'bst', label: 'BST simples', hint: 'Insere pela ordem dada. Valores crescentes degeneram numa lista.', input: '50,30,70,20,40,60,80' },
    { kind: 'avl', label: 'AVL', hint: 'A mesma inserção, com rotações a manter a altura logarítmica.', input: '10,20,30,40,50,25' },
    { kind: 'heap', label: 'Min-heap', hint: 'Insere todos os valores e depois extrai o mínimo duas vezes.', input: '7,3,9,1,5' },
    { kind: 'trie', label: 'Trie', hint: 'Inserção e pesquisa por prefixo.' },
    { kind: 'segtree', label: 'Árvore de segmentos', hint: 'Consulta e actualização por intervalo.' },
    { kind: 'fenwick', label: 'Fenwick (BIT)', hint: 'Somas de prefixo com lowbit.' },
  ]],
  ['Hashing e caches', [
    { kind: 'hash', label: 'Tabela de hash', hint: 'Encadeamento com rehash aos 0,75. Experimenta múltiplos de 4 para forçar colisões.', input: '15,11,27,8,19,35,43' },
    { kind: 'lru', label: 'Cache LRU', hint: 'Mapa mais lista duplamente ligada.' },
    { kind: 'bloom', label: 'Bloom filter', hint: 'Falsos positivos, nunca falsos negativos.' },
    { kind: 'ring', label: 'Hashing consistente', hint: 'O que se move quando entra um nó.' },
  ]],
  ['Grafos', [
    { kind: 'graph-bfs', label: 'BFS', hint: 'Exploração por camadas.' },
    { kind: 'graph-dfs', label: 'DFS', hint: 'Exploração em profundidade.' },
    { kind: 'graph-dijkstra', label: 'Dijkstra', hint: 'Caminhos mínimos com pesos não negativos.' },
    { kind: 'unionfind', label: 'Union-Find', hint: 'Uniões e compressão de caminho.' },
  ]],
  ['Programação dinâmica', [
    { kind: 'dp-knapsack', label: 'Mochila 0/1', hint: 'Preenchimento da tabela.' },
    { kind: 'dp-lcs', label: 'LCS', hint: 'Maior subsequência comum.' },
  ]],
]
const all = groups.flatMap(g => g[1])
const MAX = 12
const sorts = all.filter(a => a.kind.startsWith('sort-'))

/** Aceita "5, 3 8;1": inteiros de 0 a 999, entre 1 e MAX valores. */
export function parse(s: string): number[] | string {
  const parts = s.split(/[\s,;]+/).filter(Boolean)
  if (!parts.length) return 'Escreve pelo menos um número.'
  if (parts.length > MAX) return `No máximo ${MAX} valores, para a animação continuar legível.`
  const xs = parts.map(Number)
  const bad = parts.find((p, i) => !/^\d+$/.test(p) || xs[i] > 999)
  return bad !== undefined ? `«${bad}» não é um inteiro entre 0 e 999.` : xs
}
const rand = (n = 8) => Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 99))
const presets: [string, () => number[]][] = [
  ['Aleatório', () => rand()],
  ['Ordenado', () => rand().sort((a, b) => a - b)],
  ['Invertido', () => rand().sort((a, b) => b - a)],
  ['Quase ordenado', () => { const a = rand().sort((x, y) => x - y); [a[2], a[5]] = [a[5], a[2]]; return a }],
  ['Com duplicados', () => rand().map(x => 10 * (1 + (x % 4)))],
]

export function Playground() {
  const [sp, setSp] = useSearchParams()
  const algo = all.find(a => a.kind === sp.get('k')) ?? all[0]
  const [draft, setDraft] = useState<string | null>(null) // texto ainda não aplicado (ou inválido)
  const v = sp.get('v')
  const text = draft ?? v ?? algo.input ?? ''
  const parsed = algo.input ? parse(text) : []
  const applied = useMemo(() => { const p = algo.input ? parse(v ?? algo.input) : null; return Array.isArray(p) ? p : undefined }, [algo, v])
  const set = (kind: VizKind, v?: string) => { setDraft(null); setSp(v ? { k: kind, v } : { k: kind }, { replace: true }) }
  const mod = modules.find(m => m.blocks.some(b => b.t === 'viz' && b.variants.some(v => v.kind === algo.kind)))
  const cmp = useMemo(() => (algo.kind.startsWith('sort-') && applied ? sorts.map(s => [s, makeFrames(s.kind, applied).length] as const) : null), [algo, applied])
  const mx = cmp ? Math.max(...cmp.map(c => c[1])) : 1
  return (
    <div className="max-w-6xl mx-auto">
      <span className="eyebrow">Experimentar</span>
      <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mt-1">Playground</h1>
      <p className="mt-2 text-lg text-muted max-w-3xl">Escolhe uma estrutura ou algoritmo, dá-lhe os teus próprios dados e percorre a execução passo a passo. O endereço guarda a experiência: podes partilhá-lo.</p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[15rem_1fr]">
        <nav className="card p-3 self-start lg:sticky lg:top-20 max-lg:flex max-lg:gap-4 max-lg:overflow-x-auto" aria-label="Algoritmos">
          {groups.map(([g, as]) => (
            <div key={g} className="mb-3 last:mb-0 shrink-0">
              <div className="eyebrow px-2 mb-1">{g}</div>
              {as.map(a => (
                <button key={a.kind} onClick={() => set(a.kind)} aria-pressed={a.kind === algo.kind}
                  className={`flex w-full items-center gap-2 text-left text-sm px-2 py-1.5 rounded-lg whitespace-nowrap transition-colors ${a.kind === algo.kind ? 'bg-accent-soft text-accent font-semibold' : 'text-muted hover:text-fg hover:bg-panel'}`}>
                  {a.label}{a.input && <span className="ml-auto text-[10px] text-accent" title="Aceita os teus dados">✎</span>}
                </button>))}
            </div>))}
        </nav>

        <div className="min-w-0">
          <div className="card p-5">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h2 className="text-xl font-bold tracking-tight">{algo.label}</h2>
              {mod && <Link to={`/m/${mod.id}`} className="text-sm text-accent hover:underline ml-auto">Ler o módulo: {mod.title} →</Link>}
            </div>
            <p className="text-sm text-muted mt-1">{algo.hint}</p>
            {algo.input ? (
              <form className="mt-4" onSubmit={e => { e.preventDefault(); if (Array.isArray(parsed)) set(algo.kind, parsed.join(',')) }}>
                <label className="eyebrow" htmlFor="pg-in">Os teus valores</label>
                <div className="flex gap-2 mt-1.5">
                  <input id="pg-in" className="field font-mono" value={text} onChange={e => setDraft(e.target.value)} inputMode="numeric" autoComplete="off" spellCheck={false} aria-invalid={!Array.isArray(parsed)} aria-describedby="pg-msg" />
                  <button className="btn btn-primary shrink-0" disabled={!Array.isArray(parsed)}>Aplicar</button>
                </div>
                <p id="pg-msg" className={`text-xs mt-1.5 ${Array.isArray(parsed) ? 'text-muted' : 'text-bad'}`}>{Array.isArray(parsed) ? `Inteiros de 0 a 999 separados por vírgula ou espaço, até ${MAX} valores.` : parsed}</p>
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {presets.map(([l, f]) => <button type="button" key={l} className="chip hover:!border-accent hover:!text-accent" onClick={() => set(algo.kind, f().join(','))}>{l}</button>)}
                  <button type="button" className="chip hover:!text-fg" onClick={() => set(algo.kind)}>↺ Repor</button>
                </div>
              </form>
            ) : <p className="text-xs text-muted mt-3">Este visualizador usa um cenário fixo, escolhido para mostrar os casos interessantes.</p>}
          </div>

          <Visualizer key={algo.kind + (applied?.join(',') ?? '')} title={algo.label} variants={[{ label: algo.label, kind: algo.kind, input: applied }]} />

          {cmp && (
            <div className="card p-5">
              <h3 className="font-semibold text-sm">Os quatro algoritmos sobre os mesmos dados</h3>
              <p className="text-xs text-muted mt-0.5">Número de passos da animação (comparações, trocas e fusões). É um indicador do trabalho feito, não uma medição de tempo.</p>
              <div className="mt-4 grid gap-2.5">
                {cmp.map(([s, n]) => (
                  <button key={s.kind} onClick={() => set(s.kind, v ?? undefined)} className="grid grid-cols-[7rem_1fr_3rem] items-center gap-3 text-sm text-left group">
                    <span className={s.kind === algo.kind ? 'font-semibold text-accent' : 'text-muted group-hover:text-fg'}>{s.label}</span>
                    <span className="h-2.5 rounded-full bg-line overflow-hidden"><span className="block h-full rounded-full transition-all duration-300" style={{ width: `${(n / mx) * 100}%`, background: s.kind === algo.kind ? 'var(--accent)' : 'var(--c-e)' }} /></span>
                    <span className="font-mono text-xs text-right">{n}</span>
                  </button>))}
              </div>
            </div>)}
        </div>
      </div>
    </div>
  )
}
