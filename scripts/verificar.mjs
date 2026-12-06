// Verificações de conteúdo: refs de snippets existem, quizzes válidos, ids únicos, fontes com URL.
// Carrega os .ts pelo Vite (já instalado); o esbuild não é dependência directa e com pnpm não é resolúvel daqui.
import { createServer } from 'vite'
const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
const { modules } = await vite.ssrLoadModule('/src/content/index.ts')
const { glossario } = await vite.ssrLoadModule('/src/content/glossario.ts')
const { snippets } = await vite.ssrLoadModule('/src/data/snippets.ts')
await vite.close()
const errs = []; const ids = new Set(); let quizQ = 0, interviews = 0, viz = 0, usecases = 0, refs = 0
for (const m of modules) {
  if (ids.has(m.id)) errs.push('id duplicado ' + m.id); ids.add(m.id)
  for (const b of m.blocks) {
    if (b.t === 'src' && !snippets[b.ref]) errs.push(`${m.id}: snippet em falta ${b.ref}`)
    if (b.t === 'src') refs++
    if (b.t === 'interview') { interviews++; for (const s of b.steps) if (s.ref) { refs++; if (!snippets[s.ref]) errs.push(`${m.id}: ref de passo em falta ${s.ref}`) } }
    if (b.t === 'quiz') for (const q of b.questions) { quizQ++; if (q.answer < 0 || q.answer >= q.options.length) errs.push(`${m.id}: resposta fora do intervalo em "${q.q}"`) }
    if (b.t === 'sources') for (const s of b.items) if (!/^https?:\/\//.test(s.url)) errs.push(`${m.id}: URL inválido ${s.url}`)
    if (b.t === 'viz') viz++
    if (b.t === 'usecase') usecases++
  }
  if (!m.blocks.some(b => b.t === 'sources')) errs.push(`${m.id}: sem fontes`)
  if (!m.blocks.some(b => b.t === 'quiz')) errs.push(`${m.id}: sem quiz`)
  if (m.id !== 'mapa-plano' && !m.blocks.some(b => b.t === 'usecase')) errs.push(`${m.id}: sem caso real`)
  if (m.id !== 'mapa-plano' && !m.blocks.some(b => b.t === 'interview')) errs.push(`${m.id}: sem exercício de entrevista`)
}
const termos = new Set()
for (const g of glossario) {
  if (termos.has(g.termo)) errs.push('termo duplicado no glossário: ' + g.termo); termos.add(g.termo)
  for (const id of g.mod) if (!ids.has(id)) errs.push(`glossário "${g.termo}": módulo inexistente ${id}`)
}
console.log(`${modules.length} módulos, ${interviews} exercícios de entrevista, ${usecases} casos reais, ${viz} visualizadores, ${quizQ} perguntas de quiz, ${refs} referências a código testado, ${glossario.length} termos de glossário`)
if (errs.length) { console.error(errs.join('\n')); process.exit(1) }
console.log('conteúdo OK')
