import type { ArrayDef, Cls, Frame, GEdge, GNode, TNode, VizKind } from './types'

const arr = (cells: (string | number)[], mark: Record<number, Cls> = {}, label?: string): ArrayDef => ({ cells: [...cells], mark, idx: true, label })

// ───────────────────────── ordenação ─────────────────────────
function sortBubble(a0: number[]): Frame[] {
  const a = [...a0], f: Frame[] = [{ note: 'Estado inicial.', arrays: [arr(a)] }]
  const n = a.length
  for (let i = 0; i < n - 1; i++) {
    let swapped = false
    for (let j = 0; j < n - 1 - i; j++) {
      const done: Record<number, Cls> = {}
      for (let k = n - i; k < n; k++) done[k] = 'c'
      f.push({ note: `Comparar a[${j}]=${a[j]} com a[${j + 1}]=${a[j + 1]}.`, arrays: [arr(a, { ...done, [j]: 'a', [j + 1]: 'a' })] })
      if (a[j] > a[j + 1]) {
        ;[a[j], a[j + 1]] = [a[j + 1], a[j]]; swapped = true
        f.push({ note: 'Fora de ordem: trocar.', arrays: [arr(a, { ...done, [j]: 'b', [j + 1]: 'b' })] })
      }
    }
    if (!swapped) break
  }
  f.push({ note: 'Ordenado. Se uma passagem não trocar nada, o ciclo termina cedo (melhor caso O(n)).', arrays: [arr(a, Object.fromEntries(a.map((_, i) => [i, 'c' as Cls])))] })
  return f
}
function sortInsertion(a0: number[]): Frame[] {
  const a = [...a0], f: Frame[] = [{ note: 'O prefixo à esquerda é sempre ordenado; cada elemento novo é inserido no sítio certo.', arrays: [arr(a)] }]
  for (let i = 1; i < a.length; i++) {
    const key = a[i]; let j = i - 1
    f.push({ note: `Escolher chave ${key} (posição ${i}).`, arrays: [arr(a, { [i]: 'b' })] })
    while (j >= 0 && a[j] > key) {
      a[j + 1] = a[j]
      f.push({ note: `${a[j]} > ${key}: deslocar ${a[j]} uma casa para a direita.`, arrays: [arr(a, { [j + 1]: 'a', [j]: 'd' })] })
      j--
    }
    a[j + 1] = key
    f.push({ note: `Colocar ${key} na posição ${j + 1}.`, arrays: [arr(a, Object.fromEntries(Array.from({ length: i + 1 }, (_, k) => [k, k === j + 1 ? 'b' : 'c' as Cls])))] })
  }
  return f
}
function sortMerge(a0: number[]): Frame[] {
  const a = [...a0], f: Frame[] = [{ note: 'Dividir ao meio recursivamente; fundir metades ordenadas.', arrays: [arr(a)] }]
  const rec = (lo: number, hi: number) => {
    if (hi - lo < 1) return
    const mid = (lo + hi) >> 1
    rec(lo, mid); rec(mid + 1, hi)
    const m: Record<number, Cls> = {}
    for (let k = lo; k <= hi; k++) m[k] = k <= mid ? 'a' : 'd'
    f.push({ note: `Fundir [${lo}..${mid}] com [${mid + 1}..${hi}] (azul e âmbar).`, arrays: [arr(a, m)] })
    const L = a.slice(lo, mid + 1), R = a.slice(mid + 1, hi + 1)
    let i = 0, j = 0, k = lo
    while (i < L.length || j < R.length) {
      a[k++] = j >= R.length || (i < L.length && L[i] <= R[j]) ? L[i++] : R[j++]
    }
    const done: Record<number, Cls> = {}
    for (let q = lo; q <= hi; q++) done[q] = 'c'
    f.push({ note: `Intervalo [${lo}..${hi}] ordenado. Com <= na fusão a ordenação é estável.`, arrays: [arr(a, done)] })
  }
  rec(0, a.length - 1)
  return f
}
function sortQuick(a0: number[]): Frame[] {
  const a = [...a0], f: Frame[] = [{ note: 'Partição de Lomuto: pivô é o último elemento do intervalo.', arrays: [arr(a)] }]
  const fixed: Record<number, Cls> = {}
  const rec = (lo: number, hi: number) => {
    if (lo > hi) return
    if (lo === hi) { fixed[lo] = 'c'; return }
    const p = a[hi]; let i = lo
    f.push({ note: `Pivô = ${p} (posição ${hi}).`, arrays: [arr(a, { ...fixed, [hi]: 'b' })] })
    for (let j = lo; j < hi; j++) {
      f.push({ note: `a[${j}]=${a[j]} ${a[j] < p ? '<' : '>='} pivô${a[j] < p ? ': vai para a zona esquerda' : ''}.`, arrays: [arr(a, { ...fixed, [hi]: 'b', [j]: 'a', [i]: 'd' })] })
      if (a[j] < p) { ;[a[i], a[j]] = [a[j], a[i]]; i++ }
    }
    ;[a[i], a[hi]] = [a[hi], a[i]]
    fixed[i] = 'c'
    f.push({ note: `Pivô fica na posição final ${i}.`, arrays: [arr(a, { ...fixed })] })
    rec(lo, i - 1); rec(i + 1, hi)
  }
  rec(0, a.length - 1)
  f.push({ note: 'Ordenado. Pior caso O(n²) com pivô mau (ex.: já ordenado); na prática sorteia-se ou usa-se mediana de três.', arrays: [arr(a, Object.fromEntries(a.map((_, i) => [i, 'c' as Cls])))] })
  return f
}
function binsearch(a0: number[]): Frame[] {
  const a = [...a0].sort((x, y) => x - y), target = a[Math.floor(a.length * 0.8)]
  const f: Frame[] = [{ note: `Procurar ${target} num array ordenado.`, arrays: [arr(a)] }]
  let lo = 0, hi = a.length - 1
  while (lo <= hi) {
    const mid = lo + ((hi - lo) >> 1) // evita overflow de (lo+hi)/2
    const m: Record<number, Cls> = {}
    for (let k = 0; k < a.length; k++) m[k] = k < lo || k > hi ? 'e' : 'e'
    for (let k = lo; k <= hi; k++) m[k] = 'a'
    m[mid] = 'b'
    f.push({ note: `lo=${lo}, hi=${hi}, mid=${mid} → a[mid]=${a[mid]}.`, arrays: [arr(a, m)] })
    if (a[mid] === target) { f.push({ note: `Encontrado em ${mid}.`, arrays: [arr(a, { [mid]: 'c' })] }); return f }
    if (a[mid] < target) lo = mid + 1; else hi = mid - 1
  }
  return f
}

// ───────────────────────── heap ─────────────────────────
function heapTree(h: number[], mark: Record<number, Cls>, i = 0): TNode | null {
  if (i >= h.length) return null
  return { label: String(h[i]), cls: mark[i], kids: [heapTree(h, mark, 2 * i + 1), heapTree(h, mark, 2 * i + 2)] }
}
function heapFrames(vals = [7, 3, 9, 1, 5]): Frame[] {
  const h: number[] = [], f: Frame[] = []
  const snap = (note: string, mark: Record<number, Cls> = {}) =>
    f.push({ note, arrays: [arr(h, mark, 'array (índice i → filhos 2i+1, 2i+2)')], tree: heapTree(h, mark) ?? undefined })
  snap('Min-heap vazio. Representado num array; pai de i é (i-1)/2.')
  for (const v of vals) {
    h.push(v); let i = h.length - 1
    snap(`insert(${v}): adicionar no fim (posição ${i}).`, { [i]: 'b' })
    while (i > 0) {
      const p = (i - 1) >> 1
      if (h[p] <= h[i]) { snap(`Pai ${h[p]} <= ${h[i]}: invariante satisfeita.`, { [i]: 'c', [p]: 'c' }); break }
      snap(`Pai ${h[p]} > ${h[i]}: sift-up (trocar).`, { [i]: 'a', [p]: 'a' })
      ;[h[p], h[i]] = [h[i], h[p]]; i = p
      snap('Trocado.', { [i]: 'b' })
    }
  }
  for (let r = 0; r < 2; r++) {
    const min = h[0]
    snap(`extractMin(): retirar a raiz ${min}.`, { 0: 'b' })
    const last = h.pop()!
    if (h.length) {
      h[0] = last; let i = 0
      snap(`Mover o último elemento (${last}) para a raiz e fazer sift-down.`, { 0: 'b' })
      for (;;) {
        const l = 2 * i + 1, rr = l + 1; let s = i
        if (l < h.length && h[l] < h[s]) s = l
        if (rr < h.length && h[rr] < h[s]) s = rr
        if (s === i) { snap('Invariante restabelecida.', { [i]: 'c' }); break }
        snap(`O menor filho ${h[s]} < ${h[i]}: trocar.`, { [i]: 'a', [s]: 'a' })
        ;[h[s], h[i]] = [h[i], h[s]]; i = s
        snap('Trocado.', { [i]: 'b' })
      }
    }
  }
  return f
}

// ───────────────────────── BST / AVL ─────────────────────────
interface BN { k: number; l: BN | null; r: BN | null; h: number }
const ht = (n: BN | null) => (n ? n.h : 0)
const upd = (n: BN) => { n.h = 1 + Math.max(ht(n.l), ht(n.r)) }
const bf = (n: BN) => ht(n.l) - ht(n.r)
function toT(n: BN | null, mark: Map<number, Cls>, showBf: boolean): TNode | null {
  if (!n) return null
  return { label: String(n.k), sub: showBf ? `fb ${bf(n) > 0 ? '+' : ''}${bf(n)}` : `h${n.h}`, cls: mark.get(n.k), kids: [toT(n.l, mark, showBf), toT(n.r, mark, showBf)] }
}
function rotR(y: BN): BN { const x = y.l!; y.l = x.r; x.r = y; upd(y); upd(x); return x }
function rotL(x: BN): BN { const y = x.r!; x.r = y.l; y.l = x; upd(x); upd(y); return y }
function bstFrames(avl: boolean, input?: number[]): Frame[] {
  const keys = input ?? (avl ? [10, 20, 30, 40, 50, 25] : [10, 20, 30, 40, 50])
  let root: BN | null = null
  const f: Frame[] = []
  const snap = (note: string, m: Map<number, Cls> = new Map()) => { const t = toT(root, m, avl); f.push({ note, tree: t ?? { label: '∅', kids: [] } }) }
  snap(avl ? 'AVL: após cada inserção, a diferença de alturas (fb) fica em {-1,0,+1}.' : 'BST simples: inserir por ordem crescente degenera numa lista.')
  for (const k of keys) {
    const node: BN = { k, l: null, r: null, h: 1 }
    if (!root) { root = node; snap(`insert(${k}): raiz.`, new Map([[k, 'b']])); continue }
    const path: BN[] = []; let c: BN = root
    for (;;) {
      path.push(c)
      const next = k < c.k ? c.l : c.r
      if (!next) { if (k < c.k) c.l = node; else c.r = node; break }
      c = next
    }
    path.forEach(upd)
    for (let i = path.length - 1; i >= 0; i--) upd(path[i])
    snap(`insert(${k}): descer comparando e ligar como folha (${path.length} comparações).`, new Map([[k, 'b']]))
    if (!avl) continue
    for (let i = path.length - 1; i >= 0; i--) {
      const n = path[i]; upd(n)
      const b = bf(n)
      if (Math.abs(b) > 1) {
        let kind = ''
        const parent = i > 0 ? path[i - 1] : null
        let sub: BN
        snap(`Nó ${n.k} desequilibrado (fb ${b}).`, new Map([[n.k, 'b']]))
        if (b > 1) { if (bf(n.l!) < 0) { n.l = rotL(n.l!); kind = 'esquerda-direita' } else kind = 'direita'; sub = rotR(n) }
        else { if (bf(n.r!) > 0) { n.r = rotR(n.r!); kind = 'direita-esquerda' } else kind = 'esquerda'; sub = rotL(n) }
        if (!parent) root = sub; else if (parent.l === n) parent.l = sub; else parent.r = sub
        for (let q = i - 1; q >= 0; q--) upd(path[q])
        snap(`Rotação ${kind} em torno de ${n.k}; nova raiz da subárvore: ${sub.k}.`, new Map([[sub.k, 'c']]))
        break
      }
    }
  }
  snap(avl ? 'Altura O(log n) garantida: pesquisa, inserção e remoção em O(log n).' : 'Altura = n: pesquisa degenera para O(n). Daí as árvores auto-equilibradas.')
  return f
}

// ───────────────────────── grafos ─────────────────────────
const GN: GNode[] = [
  { id: 'A', x: 60, y: 130 }, { id: 'B', x: 190, y: 40 }, { id: 'C', x: 190, y: 220 },
  { id: 'D', x: 350, y: 40 }, { id: 'E', x: 350, y: 220 }, { id: 'F', x: 490, y: 130 },
]
const GE: GEdge[] = [
  { a: 'A', b: 'B', w: 4 }, { a: 'A', b: 'C', w: 2 }, { a: 'B', b: 'C', w: 1 }, { a: 'B', b: 'D', w: 5 },
  { a: 'C', b: 'E', w: 8 }, { a: 'D', b: 'E', w: 3 }, { a: 'D', b: 'F', w: 6 }, { a: 'E', b: 'F', w: 2 },
]
const nbrs = (id: string) => GE.filter(e => e.a === id || e.b === id).map(e => ({ to: e.a === id ? e.b : e.a, w: e.w!, e })).sort((x, y) => x.to.localeCompare(y.to))
const gsnap = (note: string, cls: Record<string, Cls>, sub: Record<string, string> = {}, ecls: Record<string, Cls> = {}, arrays?: ArrayDef[]): Frame => ({
  note, arrays,
  graph: { nodes: GN.map(n => ({ ...n, cls: cls[n.id], sub: sub[n.id] })), edges: GE.map(e => ({ ...e, cls: ecls[e.a + e.b] })) },
})
function bfs(): Frame[] {
  const f: Frame[] = [], cls: Record<string, Cls> = {}, ec: Record<string, Cls> = {}
  const q = ['A']; cls.A = 'd'
  f.push(gsnap('BFS a partir de A: fila FIFO; visita por camadas (distância mínima em arestas).', { ...cls }, {}, {}, [arr(q, {}, 'fila')]))
  while (q.length) {
    const u = q.shift()!; cls[u] = 'b'
    f.push(gsnap(`Retirar ${u} da fila.`, { ...cls }, {}, { ...ec }, [arr(q, {}, 'fila')]))
    for (const { to, e } of nbrs(u)) if (!cls[to]) { cls[to] = 'd'; q.push(to); ec[e.a + e.b] = 'a'; f.push(gsnap(`Descobrir ${to}: marcar ao entrar na fila (evita duplicados).`, { ...cls }, {}, { ...ec }, [arr(q, {}, 'fila')])) }
    cls[u] = 'c'
  }
  f.push(gsnap('Concluído: O(V+E).', { ...cls }, {}, { ...ec }, [arr(q, {}, 'fila')]))
  return f
}
function dfs(): Frame[] {
  const f: Frame[] = [], cls: Record<string, Cls> = {}, ec: Record<string, Cls> = {}
  const st: string[] = []
  const rec = (u: string) => {
    cls[u] = 'b'; st.push(u)
    f.push(gsnap(`Entrar em ${u} (pilha de chamadas).`, { ...cls }, {}, { ...ec }, [arr(st, {}, 'pilha')]))
    for (const { to, e } of nbrs(u)) if (!cls[to]) { ec[e.a + e.b] = 'a'; rec(to); f.push(gsnap(`Voltar a ${u} (backtrack).`, { ...cls }, {}, { ...ec }, [arr(st, {}, 'pilha')])) }
    cls[u] = 'c'; st.pop()
  }
  rec('A')
  f.push(gsnap('Concluído: O(V+E). Em Java, para grafos profundos usa pilha explícita (Deque) em vez de recursão, para evitar StackOverflowError.', { ...cls }, {}, { ...ec }, [arr(st, {}, 'pilha')]))
  return f
}
function dijkstra(): Frame[] {
  const f: Frame[] = [], cls: Record<string, Cls> = {}, ec: Record<string, Cls> = {}
  const dist: Record<string, number> = Object.fromEntries(GN.map(n => [n.id, Infinity])); dist.A = 0
  const prev: Record<string, string> = {}
  const pq: [number, string][] = [[0, 'A']]; const done = new Set<string>()
  const subs = () => Object.fromEntries(GN.map(n => [n.id, dist[n.id] === Infinity ? '∞' : String(dist[n.id])]))
  const pqa = () => arr(pq.map(([d, v]) => `${v}:${d}`), {}, 'fila de prioridade (nó:distância)')
  f.push(gsnap('Dijkstra: pesos não negativos. Escolher sempre o nó de menor distância provisória.', { A: 'd' }, subs(), {}, [pqa()]))
  while (pq.length) {
    pq.sort((x, y) => x[0] - y[0])
    const [d, u] = pq.shift()!
    if (done.has(u)) continue
    done.add(u); cls[u] = 'b'
    f.push(gsnap(`Extrair ${u} com distância ${d}: é definitiva.`, { ...cls }, subs(), { ...ec }, [pqa()]))
    for (const { to, w } of nbrs(u)) if (!done.has(to) && d + w < dist[to]) {
      dist[to] = d + w; prev[to] = u; pq.push([dist[to], to]); cls[to] = 'd'
      f.push(gsnap(`Relaxar ${u}→${to}: ${d}+${w} = ${d + w} melhora.`, { ...cls }, subs(), { ...ec }, [pqa()]))
    }
    cls[u] = 'c'
  }
  for (const v of Object.keys(prev)) { const e = GE.find(x => (x.a === v && x.b === prev[v]) || (x.b === v && x.a === prev[v]))!; ec[e.a + e.b] = 'c' }
  f.push(gsnap('Árvore de caminhos mínimos a verde. O((V+E) log V) com heap binário.', { ...cls }, subs(), ec, [pqa()]))
  return f
}

// ───────────────────────── trie ─────────────────────────
interface TR { c: string; end: boolean; kids: Map<string, TR> }
function trieT(n: TR, mark: Set<TR>, sel: Set<TR>): TNode {
  return { label: n.c, sub: n.end ? '•' : undefined, cls: sel.has(n) ? 'c' : mark.has(n) ? 'b' : undefined, kids: [...n.kids.values()].sort((a, b) => a.c.localeCompare(b.c)).map(k => trieT(k, mark, sel)) }
}
function trieFrames(): Frame[] {
  const root: TR = { c: '∙', end: false, kids: new Map() }, f: Frame[] = []
  const words = ['casa', 'cão', 'carro', 'cara', 'bola']
  f.push({ note: 'Trie: cada aresta é um carácter; o prefixo comum é partilhado.', tree: trieT(root, new Set(), new Set()) })
  for (const w of words) {
    let n = root; const path = new Set<TR>()
    for (const ch of w) {
      const had = n.kids.has(ch)
      if (!had) n.kids.set(ch, { c: ch, end: false, kids: new Map() })
      n = n.kids.get(ch)!; path.add(n)
      f.push({ note: `insert("${w}"): '${ch}' ${had ? 'já existe (prefixo partilhado)' : 'criado'}.`, tree: trieT(root, path, new Set()) })
    }
    n.end = true
    f.push({ note: `"${w}" termina aqui (•).`, tree: trieT(root, path, new Set()) })
  }
  let n = root; const p = new Set<TR>()
  for (const ch of 'ca') { n = n.kids.get(ch)!; p.add(n) }
  f.push({ note: 'startsWith("ca"): descer 2 níveis em O(|prefixo|), independente do nº de palavras.', tree: trieT(root, p, new Set()) })
  const sel = new Set<TR>(), out: string[] = []
  const walk = (x: TR, s: string) => { sel.add(x); if (x.end) out.push(s); for (const k of [...x.kids.values()].sort((a, b) => a.c.localeCompare(b.c))) walk(k, s + k.c) }
  walk(n, 'ca')
  f.push({ note: `Autocomplete: DFS na subárvore devolve ${out.join(', ')}.`, tree: trieT(root, p, sel), arrays: [arr(out, {}, 'sugestões')] })
  return f
}

// ───────────────────────── hash map ─────────────────────────
function hashFrames(keys = [15, 11, 27, 8, 19, 35, 43]): Frame[] {
  let cap = 4; let b: number[][] = Array.from({ length: cap }, () => []); let size = 0
  const f: Frame[] = []
  const tbl = (mark: Record<string, Cls> = {}) => ({ head: ['bucket', 'cadeia'], rowHead: b.map((_, i) => String(i)), rows: b.map(c => [c.length ? c.join(' → ') : '·']), mark })
  f.push({ note: 'Hash com encadeamento: índice = chave mod capacidade; factor de carga máximo 0,75.', table: { ...tbl(), rowHead: b.map((_, i) => String(i)) } })
  for (const k of keys) {
    const i = k % cap
    f.push({ note: `put(${k}): ${k} mod ${cap} = ${i}.${b[i].length ? ' Colisão: o bucket já tem entradas.' : ''}`, table: tbl({ [`${i},0`]: 'a' }) })
    b[i].push(k); size++
    f.push({ note: `Inserido. size=${size}, carga=${(size / cap).toFixed(2)}.`, table: tbl({ [`${i},0`]: 'b' }) })
    if (size > cap * 0.75) {
      cap *= 2; const old = b.flat(); b = Array.from({ length: cap }, () => []); old.forEach(x => b[x % cap].push(x))
      f.push({ note: `Carga > 0,75: duplicar capacidade para ${cap} e redistribuir (rehash, O(n) amortizado O(1)).`, table: tbl(Object.fromEntries(b.map((_, r) => [`${r},0`, 'd' as Cls]))) })
    }
  }
  return f
}

// ───────────────────────── union-find ─────────────────────────
function ufFrames(): Frame[] {
  const n = 8, p = Array.from({ length: n }, (_, i) => i), rk = Array(n).fill(0), f: Frame[] = []
  const forest = (mark: Record<number, Cls>): TNode => {
    const kids = (r: number): TNode => ({ label: String(r), cls: mark[r], kids: p.map((q, i) => (q === r && i !== r ? i : -1)).filter(i => i >= 0).map(kids) })
    return { label: '', hidden: true, kids: p.map((q, i) => (q === i ? kids(i) : null)).filter(Boolean) as TNode[] }
  }
  const snap = (note: string, mark: Record<number, Cls> = {}) => f.push({ note, arrays: [arr(p, mark, 'parent[]'), arr(rk, {}, 'rank[]')], tree: forest(mark) })
  const find = (x: number): number => {
    const path = [x]; while (p[x] !== x) { x = p[x]; path.push(x) }
    const root = x
    if (path.length > 2) { path.forEach(v => (p[v] = root)); snap(`find: compressão de caminho — ${path.slice(0, -1).join(', ')} passam a apontar directamente para a raiz ${root}.`, { [root]: 'c' }) }
    return root
  }
  snap('Cada elemento é a sua própria componente.')
  const ops: [number, number][] = [[0, 1], [2, 3], [0, 2], [4, 5], [6, 7], [4, 6], [0, 4], [3, 7]]
  for (const [a, b] of ops) {
    const ra = find(a), rb = find(b)
    if (ra === rb) { snap(`union(${a},${b}): já estão na mesma componente.`, { [ra]: 'c' }); continue }
    if (rk[ra] < rk[rb]) p[ra] = rb; else if (rk[ra] > rk[rb]) p[rb] = ra; else { p[rb] = ra; rk[ra]++ }
    snap(`union(${a},${b}): ligar a raiz de menor rank à de maior (union by rank).`, { [ra]: 'b', [rb]: 'b' })
  }
  return f
}

// ───────────────────────── programação dinâmica ─────────────────────────
function knapsack(): Frame[] {
  const w = [1, 3, 4, 5], v = [1, 4, 5, 7], W = 7, n = w.length, f: Frame[] = []
  const dp = Array.from({ length: n + 1 }, () => Array(W + 1).fill(0))
  const head = Array.from({ length: W + 1 }, (_, i) => String(i)), rh = ['∅', ...w.map((x, i) => `item ${i + 1} (p${x}, v${v[i]})`)]
  const mk = (m: Record<string, Cls>) => ({ head, rowHead: rh, rows: dp.map(r => [...r]), mark: m })
  f.push({ note: 'dp[i][c] = melhor valor usando os i primeiros itens com capacidade c.', table: mk({}) })
  for (let i = 1; i <= n; i++) for (let c = 0; c <= W; c++) {
    const skip = dp[i - 1][c], take = c >= w[i - 1] ? dp[i - 1][c - w[i - 1]] + v[i - 1] : -1
    dp[i][c] = Math.max(skip, take)
    const m: Record<string, Cls> = { [`${i},${c}`]: 'b', [`${i - 1},${c}`]: 'a' }
    if (take >= 0) m[`${i - 1},${c - w[i - 1]}`] = 'd'
    f.push({ note: `dp[${i}][${c}] = max(não levar: ${skip}${take >= 0 ? `, levar: ${take}` : ', levar: impossível'}) = ${dp[i][c]}.`, table: mk(m) })
  }
  const path: Record<string, Cls> = {}; let c = W
  for (let i = n; i >= 1; i--) { path[`${i},${c}`] = 'c'; if (dp[i][c] !== dp[i - 1][c]) c -= w[i - 1] }
  f.push({ note: `Resposta dp[${n}][${W}] = ${dp[n][W]}. Reconstrução (verde): seguir onde o valor mudou.`, table: mk(path) })
  return f
}
function lcs(): Frame[] {
  const A = 'ABCBDAB', B = 'BDCABA', f: Frame[] = []
  const dp = Array.from({ length: A.length + 1 }, () => Array(B.length + 1).fill(0))
  const mk = (m: Record<string, Cls>) => ({ head: ['∅', ...B], rowHead: ['∅', ...A], rows: dp.map(r => [...r]), mark: m })
  f.push({ note: `LCS de "${A}" e "${B}". dp[i][j] = tamanho da maior subsequência comum dos prefixos.`, table: mk({}) })
  for (let i = 1; i <= A.length; i++) for (let j = 1; j <= B.length; j++) {
    if (A[i - 1] === B[j - 1]) { dp[i][j] = dp[i - 1][j - 1] + 1; f.push({ note: `'${A[i - 1]}' = '${B[j - 1]}': dp = diagonal + 1 = ${dp[i][j]}.`, table: mk({ [`${i},${j}`]: 'b', [`${i - 1},${j - 1}`]: 'a' }) }) }
    else { dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]); f.push({ note: `'${A[i - 1]}' ≠ '${B[j - 1]}': dp = max(cima ${dp[i - 1][j]}, esquerda ${dp[i][j - 1]}) = ${dp[i][j]}.`, table: mk({ [`${i},${j}`]: 'b', [`${i - 1},${j}`]: 'a', [`${i},${j - 1}`]: 'd' }) }) }
  }
  let i = A.length, j = B.length, s = ''; const path: Record<string, Cls> = {}
  while (i > 0 && j > 0) {
    path[`${i},${j}`] = 'c'
    if (A[i - 1] === B[j - 1]) { s = A[i - 1] + s; i--; j-- } else if (dp[i - 1][j] >= dp[i][j - 1]) i--; else j--
  }
  f.push({ note: `Reconstrução: uma LCS é "${s}" (comprimento ${dp[A.length][B.length]}).`, table: mk(path) })
  return f
}

// ───────────────────────── probabilísticas / sistemas ─────────────────────────
const strHash = (s: string, seed: number) => {
  let h = seed >>> 0
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0
  h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b) >>> 0; h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35) >>> 0; h ^= h >>> 16 // mistura final (murmur3 fmix32)
  return h >>> 0
}
function bloom(): Frame[] {
  const m = 24, k = 3, bits = Array(m).fill(0), f: Frame[] = []
  const pos = (s: string) => Array.from({ length: k }, (_, i) => (strHash(s, 2166136261) + i * (strHash(s, 40503) | 1)) % m)
  f.push({ note: `Bloom filter: ${m} bits, k=${k} funções (double hashing h1 + i·h2). Sem falsos negativos; falsos positivos possíveis.`, arrays: [arr(bits, {}, 'bits')] })
  for (const w of ['maputo', 'beira', 'nampula']) {
    const ps = pos(w); ps.forEach(p => (bits[p] = 1))
    f.push({ note: `add("${w}") → bits ${ps.join(', ')} a 1.`, arrays: [arr(bits, Object.fromEntries(ps.map(p => [p, 'b' as Cls])), 'bits')] })
  }
  const present = pos('beira')
  f.push({ note: 'mightContain("beira"): todos os bits a 1 → "possivelmente presente" (e está).', arrays: [arr(bits, Object.fromEntries(present.map(p => [p, 'c' as Cls])), 'bits')] })
  let neg = '', fp = ''
  for (let i = 0; i < 5000 && (!neg || !fp); i++) {
    const s = `chave-${i}`, ok = pos(s).every(p => bits[p])
    if (ok && !fp) fp = s; if (!ok && !neg) neg = s
  }
  f.push({ note: `mightContain("${neg}"): algum bit a 0 → "definitivamente ausente".`, arrays: [arr(bits, Object.fromEntries(pos(neg).map(p => [p, bits[p] ? 'c' : 'e'] as [number, Cls])), 'bits')] })
  if (fp) f.push({ note: `mightContain("${fp}"): todos os bits a 1 por coincidência → FALSO POSITIVO. Nunca foi inserida. Taxa ≈ (1−e^(−kn/m))^k.`, arrays: [arr(bits, Object.fromEntries(pos(fp).map(p => [p, 'd' as Cls])), 'bits')] })
  return f
}
function ring(): Frame[] {
  const f: Frame[] = [], pos = (s: string) => strHash(s, 2166136261) % 360
  const owners = ['A', 'B', 'C', 'D'], cl: Record<string, Cls> = { A: 'a', B: 'b', C: 'c', D: 'd' }
  const keys = Array.from({ length: 24 }, (_, i) => `k${i}`)
  const mk = (active: string[], prevOwner?: Record<string, string>) => {
    const vn = active.flatMap(o => [0, 1, 2, 3].map(v => ({ o, label: `${o}${v}`, pos: pos(`${o}#${v}`) }))).sort((x, y) => x.pos - y.pos)
    const own = (p: number) => (vn.find(v => v.pos >= p) ?? vn[0]).o
    const res: Record<string, string> = {}
    keys.forEach(k => (res[k] = own(pos(k))))
    return { vn, res, ring: { nodes: vn.map(v => ({ label: v.label, pos: v.pos, cls: cl[v.o] })), keys: keys.map(k => ({ label: '', pos: pos(k), cls: cl[res[k]], moved: !!prevOwner && prevOwner[k] !== res[k] })) } }
  }
  const s1 = mk(['A', 'B', 'C'])
  const count = (r: Record<string, string>) => owners.map(o => `${o}:${Object.values(r).filter(x => x === o).length}`).join('  ')
  f.push({ note: `3 nós × 4 vnodes. Cada chave pertence ao primeiro vnode no sentido horário. Distribuição → ${count(s1.res)}.`, ring: s1.ring })
  const s2 = mk(['A', 'B', 'C', 'D'], s1.res)
  const moved = keys.filter(k => s1.res[k] !== s2.res[k]).length
  f.push({ note: `Entra o nó D: ${moved} de ${keys.length} chaves mudam de dono (com contorno), todas para D. Esperado ≈ 1/4; com tão poucos vnodes a variância é alta. Com hash mod N mudariam quase todas. Distribuição → ${count(s2.res)}.`, ring: s2.ring })
  return f
}
function lru(): Frame[] {
  const cap = 3, order: string[] = [], f: Frame[] = []
  const snap = (note: string, mark: Record<number, Cls> = {}) => f.push({ note, arrays: [arr(order, mark, 'MRU → LRU (cabeça → cauda da lista dupla)')] })
  snap(`LRU capacidade ${cap}: HashMap<K,Nó> + lista duplamente ligada; get/put em O(1).`)
  const touch = (k: string, verb: string) => { const i = order.indexOf(k); if (i >= 0) order.splice(i, 1); else if (order.length === cap) { const ev = order.pop()!; snap(`Cheia: despejar a cauda (${ev}).`, { [order.length]: 'b' }) } order.unshift(k); snap(`${verb}(${k}): ${k} passa a mais recente.`, { 0: 'c' }) }
  for (const [op, k] of [['put', 'A'], ['put', 'B'], ['put', 'C'], ['get', 'A'], ['put', 'D'], ['get', 'C'], ['put', 'E']] as const) touch(k, op)
  return f
}
function segtree(): Frame[] {
  const a = [2, 5, 1, 4, 9, 3, 7, 6], n = a.length, f: Frame[] = []
  const t = Array(2 * n).fill(0)
  const mk = (lo: number, hi: number, i: number, m: Map<number, Cls>): TNode => ({
    label: String(t[i]), sub: `[${lo},${hi}]`, cls: m.get(i), kids: lo === hi ? [] : [mk(lo, (lo + hi) >> 1, 2 * i, m), mk(((lo + hi) >> 1) + 1, hi, 2 * i + 1, m)],
  })
  const build = (i: number, lo: number, hi: number) => { if (lo === hi) { t[i] = a[lo]; return } const m = (lo + hi) >> 1; build(2 * i, lo, m); build(2 * i + 1, m + 1, hi); t[i] = t[2 * i] + t[2 * i + 1] }
  build(1, 0, n - 1)
  f.push({ note: 'Árvore de segmentos de somas: cada nó guarda a soma do seu intervalo. Construção O(n).', tree: mk(0, n - 1, 1, new Map()), arrays: [arr(a, {}, 'a[]')] })
  const ql = 2, qr = 6, m = new Map<number, Cls>(); let sum = 0
  const q = (i: number, lo: number, hi: number) => {
    if (qr < lo || hi < ql) { m.set(i, 'e'); f.push({ note: `[${lo},${hi}] fora de [${ql},${qr}]: ignorar.`, tree: mk(0, n - 1, 1, new Map(m)), arrays: [arr(a, {}, 'a[]')] }); return }
    if (ql <= lo && hi <= qr) { m.set(i, 'c'); sum += t[i]; f.push({ note: `[${lo},${hi}] totalmente dentro: somar ${t[i]} (acumulado ${sum}).`, tree: mk(0, n - 1, 1, new Map(m)), arrays: [arr(a, {}, 'a[]')] }); return }
    m.set(i, 'a'); f.push({ note: `[${lo},${hi}] sobreposição parcial: descer aos filhos.`, tree: mk(0, n - 1, 1, new Map(m)), arrays: [arr(a, {}, 'a[]')] })
    const mid = (lo + hi) >> 1; q(2 * i, lo, mid); q(2 * i + 1, mid + 1, hi)
  }
  q(1, 0, n - 1)
  f.push({ note: `sum(${ql},${qr}) = ${sum}. No máximo ~4 log n nós visitados: O(log n).`, tree: mk(0, n - 1, 1, new Map(m)), arrays: [arr(a, Object.fromEntries(a.map((_, i) => [i, i >= ql && i <= qr ? 'c' : 'e'] as [number, Cls])), 'a[]')] })
  return f
}
function fenwick(): Frame[] {
  const a = [3, 2, -1, 6, 5, 4, -3, 3], n = a.length, bit = Array(n + 1).fill(0), f: Frame[] = []
  const show = (note: string, mark: Record<number, Cls> = {}) => f.push({ note, arrays: [arr(bit.slice(1), Object.fromEntries(Object.entries(mark).map(([k, v]) => [Number(k) - 1, v])), 'BIT[1..n] (índices base 1)')] })
  for (let i = 1; i <= n; i++) for (let j = i; j <= n; j += j & -j) bit[j] += a[i - 1]
  show('Fenwick (BIT): BIT[i] guarda a soma de (i - lowbit(i), i]. lowbit(i) = i & -i.')
  let i = 3; const touched: Record<number, Cls> = {}
  while (i <= n) { bit[i] += 2; touched[i] = 'b'; show(`update(3, +2): BIT[${i}] += 2; i += lowbit(i) → ${i + (i & -i)}.`, { ...touched }); i += i & -i }
  i = 7; let s = 0; const q: Record<number, Cls> = {}
  while (i > 0) { s += bit[i]; q[i] = 'c'; show(`prefix(7): somar BIT[${i}]=${bit[i]} (total ${s}); i -= lowbit(i) → ${i - (i & -i)}.`, { ...q }); i -= i & -i }
  show(`prefix(7) = ${s}: apenas ${Object.keys(q).length} acessos (≤ log₂ n). Simples, rápido e com constantes baixas.`, q)
  return f
}

export function makeFrames(kind: VizKind, input?: number[]): Frame[] {
  const rnd = input ?? [38, 27, 43, 3, 9, 82, 10]
  switch (kind) {
    case 'sort-bubble': return sortBubble(rnd)
    case 'sort-insertion': return sortInsertion(rnd)
    case 'sort-merge': return sortMerge(rnd)
    case 'sort-quick': return sortQuick(rnd)
    case 'binsearch': return binsearch(input ?? [2, 5, 8, 12, 16, 23, 38, 56, 72, 91])
    case 'heap': return heapFrames(input)
    case 'bst': return bstFrames(false, input)
    case 'avl': return bstFrames(true, input)
    case 'graph-bfs': return bfs()
    case 'graph-dfs': return dfs()
    case 'graph-dijkstra': return dijkstra()
    case 'trie': return trieFrames()
    case 'hash': return hashFrames(input)
    case 'unionfind': return ufFrames()
    case 'dp-knapsack': return knapsack()
    case 'dp-lcs': return lcs()
    case 'bloom': return bloom()
    case 'ring': return ring()
    case 'lru': return lru()
    case 'segtree': return segtree()
    case 'fenwick': return fenwick()
  }
}
