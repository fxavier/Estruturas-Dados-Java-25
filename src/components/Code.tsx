import { useState } from 'react'
const KW = new Set('abstract assert boolean break byte case catch char class continue default do double else enum extends final finally float for if implements import instanceof int interface long new package private protected public return short static super switch synchronized this throw throws try var void volatile while record sealed permits yield non-sealed'.split(' '))
const LIT = new Set(['true', 'false', 'null'])
function hl(code: string) {
  const re = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("""[\s\S]*?"""|"(?:\\.|[^"\\])*")|(@\w+)|\b(\d[\d_]*(?:\.\d+)?[LlDdFf]?)\b|\b([A-Za-z_]\w*)\b/g
  const out: (string | { c: string; s: string })[] = []; let last = 0, m: RegExpExecArray | null
  while ((m = re.exec(code))) {
    if (m.index > last) out.push(code.slice(last, m.index))
    if (m[1]) out.push({ c: 'cm', s: m[1] }); else if (m[2]) out.push({ c: 'st', s: m[2] }); else if (m[3]) out.push({ c: 'an', s: m[3] })
    else if (m[4]) out.push({ c: 'nu', s: m[4] }); else if (KW.has(m[5])) out.push({ c: 'kw', s: m[5] }); else if (LIT.has(m[5])) out.push({ c: 'nu', s: m[5] })
    else if (/^[A-Z]/.test(m[5])) out.push({ c: 'ty', s: m[5] }); else out.push(m[5])
    last = re.lastIndex
  }
  out.push(code.slice(last))
  return out.map((x, i) => (typeof x === 'string' ? x : <span key={i} className={`tk-${x.c}`}>{x.s}</span>))
}
export function Code({ code, title, file }: { code: string; title?: string; file?: string }) {
  const [ok, setOk] = useState(false)
  const lines = code.split('\n').length, long = lines > 60 // ficheiros inteiros começam recolhidos
  const [open, setOpen] = useState(false)
  return (
    <div className="card my-5 overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-2 text-xs border-b border-line bg-panel text-muted">
        <span className="flex gap-1.5 mr-1" aria-hidden><i className="h-2.5 w-2.5 rounded-full bg-bad/60" /><i className="h-2.5 w-2.5 rounded-full bg-warn/60" /><i className="h-2.5 w-2.5 rounded-full bg-ok/60" /></span>
        <span className="font-medium text-fg truncate">{title ?? 'Java 25'}</span>
        {file && <span className="chip font-mono !text-[10px] hidden sm:inline-flex" title="Extraído do laboratório; compila e tem testes">✓ {file}</span>}
        <button className="ml-auto rounded-md px-2 py-0.5 hover:bg-accent-soft hover:text-accent" onClick={() => { void navigator.clipboard?.writeText(code); setOk(true); setTimeout(() => setOk(false), 1200) }}>{ok ? '✓ copiado' : 'copiar'}</button>
      </div>
      <pre className={`p-4 overflow-x-auto text-[13px] leading-6 font-mono ${long && !open ? 'max-h-[30rem] overflow-y-hidden' : ''}`} style={{ background: 'var(--code-bg)' }}><code>{hl(code)}</code></pre>
      {long && <button className="w-full py-2 text-xs font-medium text-accent border-t border-line bg-panel hover:bg-accent-soft" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? '▲ Recolher' : `▼ Mostrar tudo (${lines} linhas)`}</button>}
    </div>
  )
}
