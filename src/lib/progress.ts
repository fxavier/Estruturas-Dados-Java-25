import { useSyncExternalStore } from 'react'
const KEY = 'edj25:done'
const read = (): string[] => { try { return JSON.parse(localStorage.getItem(KEY) ?? '[]') } catch { return [] } }
let snap = read()
const subs = new Set<() => void>()
export function toggleDone(id: string) {
  snap = snap.includes(id) ? snap.filter(x => x !== id) : [...snap, id]
  try { localStorage.setItem(KEY, JSON.stringify(snap)) } catch { /* sem storage */ }
  subs.forEach(f => f())
}
export const useDone = () => useSyncExternalStore(cb => { subs.add(cb); return () => subs.delete(cb) }, () => snap)
export const lastVisited = () => { try { return localStorage.getItem('edj25:last') } catch { return null } }
export const setLastVisited = (id: string) => { try { localStorage.setItem('edj25:last', id) } catch { /* sem storage */ } }
