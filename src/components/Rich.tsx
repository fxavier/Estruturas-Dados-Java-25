import type { ReactNode } from 'react'
export function Rich({ text }: { text: string }) {
  const out: ReactNode[] = []
  // *itálico* só quando os asteriscos abraçam o texto, para não apanhar «a * b» nem `Atomic*`
  const re = /(`[^`]+`|\*\*[^*]+\*\*|(?<![\w*])\*[^\s*`](?:[^*`]*[^\s*`])?\*(?![\w*]))/g
  text.split(re).forEach((s, i) => {
    if (s.startsWith('`')) out.push(<code key={i} className="px-1.5 py-0.5 rounded-md text-[0.86em] font-mono" style={{ background: 'var(--code-inline)' }}>{s.slice(1, -1)}</code>)
    else if (s.startsWith('**')) out.push(<strong key={i}><Rich text={s.slice(2, -2)} /></strong>) // recursivo: **negrito com `código`**
    else if (s.length > 2 && s.startsWith('*') && s.endsWith('*')) out.push(<em key={i}>{s.slice(1, -1)}</em>)
    else out.push(s)
  })
  return <>{out}</>
}
