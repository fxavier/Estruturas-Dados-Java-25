export type Cls = 'a' | 'b' | 'c' | 'd' | 'e'
// a azul = em comparação/activo, b rosa = escrita/troca/atual, c verde = concluído, d âmbar = fronteira/secundário, e cinza = ignorado

export interface ArrayDef {
  label?: string
  cells: (string | number)[]
  mark?: Record<number, Cls>
  idx?: boolean
}
export interface TNode {
  label: string
  sub?: string
  cls?: Cls
  hidden?: boolean
  kids: (TNode | null)[]
}
export interface GNode { id: string; x: number; y: number; cls?: Cls; sub?: string }
export interface GEdge { a: string; b: string; w?: number; cls?: Cls }
export interface TableDef {
  head?: string[]
  rowHead?: string[]
  rows: (string | number)[][]
  mark?: Record<string, Cls> // "r,c"
}
export interface RingDef {
  nodes: { label: string; pos: number; cls: Cls }[]
  keys: { label: string; pos: number; cls: Cls; moved?: boolean }[]
}
export interface Frame {
  note: string
  arrays?: ArrayDef[]
  tree?: TNode
  graph?: { nodes: GNode[]; edges: GEdge[] }
  table?: TableDef
  ring?: RingDef
}
export type VizKind =
  | 'sort-bubble' | 'sort-insertion' | 'sort-merge' | 'sort-quick'
  | 'heap' | 'bst' | 'avl' | 'graph-bfs' | 'graph-dfs' | 'graph-dijkstra'
  | 'trie' | 'hash' | 'unionfind' | 'dp-knapsack' | 'dp-lcs' | 'bloom'
  | 'ring' | 'lru' | 'segtree' | 'fenwick' | 'binsearch'
export interface VizVariant { label: string; kind: VizKind; input?: number[] }
