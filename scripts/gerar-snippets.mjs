// Extrai as regiões "// >>> Nome" ... "// <<<" de laboratorio/src/main/java para src/data/snippets.ts
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
const dir = new URL('../laboratorio/src/main/java/eda/', import.meta.url)
const out = {}
for (const f of readdirSync(dir, { recursive: true }).filter(x => x.endsWith('.java')).sort()) { // recursive: inclui eda/adt/
  let name = null, buf = []
  for (const line of readFileSync(new URL(f, dir), 'utf8').split('\n')) {
    const m = line.match(/^\s*\/\/ >>> (\S+)/)
    if (m) { name = m[1]; buf = []; continue }
    if (/^\s*\/\/ <<</.test(line)) {
      if (name) { const ind = Math.min(...buf.filter(l => l.trim()).map(l => l.match(/^ */)[0].length)); out[name] = { file: `eda/${f}`, code: buf.map(l => l.slice(ind)).join('\n') } }
      name = null; continue
    }
    if (name) buf.push(line)
  }
}
writeFileSync(new URL('../src/data/snippets.ts', import.meta.url), `// GERADO por scripts/gerar-snippets.mjs — não editar.\nexport const snippets: Record<string, { file: string; code: string }> = ${JSON.stringify(out, null, 1)}\n`)
console.log(Object.keys(out).length, 'snippets')
