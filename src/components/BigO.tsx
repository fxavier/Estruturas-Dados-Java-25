import { useState } from 'react'
const fmt = (x: number) => (x >= 1e21 ? '∞ (inviável)' : x >= 1e6 ? x.toExponential(1).replace('e+', '×10^') : Math.round(x).toLocaleString('pt-PT'))
const time = (ops: number) => { const s = ops / 1e9; return s < 1e-6 ? `${(s * 1e9).toFixed(0)} ns` : s < 1e-3 ? `${(s * 1e6).toFixed(1)} µs` : s < 1 ? `${(s * 1e3).toFixed(1)} ms` : s < 3600 ? `${s.toFixed(1)} s` : s < 3.15e7 ? `${(s / 86400).toFixed(1)} dias` : s < 3e19 ? `${(s / 3.15e7).toExponential(1)} anos` : 'mais que a idade do universo' }
export function BigO() {
  const [k, setK] = useState(4)
  const n = Math.pow(10, k) // n = 10^k
  const rows: [string, number][] = [['O(1)', 1], ['O(log n)', Math.log2(n)], ['O(n)', n], ['O(n log n)', n * Math.log2(n)], ['O(n²)', n * n], ['O(n³)', n ** 3], ['O(2ⁿ)', n > 60 ? Infinity : 2 ** n]]
  const mx = Math.log10(1e18)
  return (
    <div className="card my-6 p-5">
      <div className="font-semibold text-sm">📈 Calculadora de crescimento</div>
      <div className="text-xs text-muted mb-3">Suposição: 10⁹ operações simples por segundo. Arrasta para mudar n.</div>
      <label className="text-sm flex items-center gap-3">n = <b className="font-mono">{n.toLocaleString('pt-PT')}</b>
        <input type="range" className="flex-1 accent-(--accent)" min={1} max={7} value={k} onChange={e => setK(Number(e.target.value))} /></label>
      <table className="w-full text-sm mt-3"><tbody>
        {rows.map(([name, ops]) => (
          <tr key={name}>
            <td className="font-mono py-1 pr-3 whitespace-nowrap">{name}</td>
            <td className="w-full"><div className="h-2.5 rounded-full transition-all duration-300" style={{ width: `${Math.min(100, Math.max(1, (Math.log10(Math.max(ops, 1)) / mx) * 100))}%`, background: ops > 1e10 ? 'var(--c-b)' : ops > 1e8 ? 'var(--c-d)' : 'var(--c-c)' }} /></td>
            <td className="font-mono text-xs text-right whitespace-nowrap pl-3">{fmt(ops)}</td>
            <td className="text-xs text-right whitespace-nowrap pl-3" style={{ color: 'var(--muted)' }}>{ops === Infinity ? '—' : time(ops)}</td>
          </tr>))}
      </tbody></table>
      <p className="text-xs mt-2" style={{ color: 'var(--muted)' }}>Escala logarítmica nas barras. É um modelo: ignora constantes, cache e GC. Serve para escolher a ordem de grandeza, não para prever milissegundos.</p>
    </div>
  )
}
