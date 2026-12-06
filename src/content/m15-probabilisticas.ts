import type { Module } from '../types'
export const m15: Module = {
  id: 'probabilisticas', part: 'Parte 5 · Estruturas avançadas', title: 'Estruturas probabilísticas: Bloom filter e HyperLogLog', icon: '🎲', minutes: 55,
  summary: 'Trocar exactidão por memória: pertença aproximada e contagem de distintos em KB.',
  blocks: [
    { t: 'p', text: "Quando o conjunto é enorme e uma resposta aproximada serve, estas estruturas usam ordens de grandeza menos memória que um `HashSet`. Pagas com **erro conhecido e limitado**, não com erro arbitrário." },
    { t: 'h', text: 'Bloom filter: «possivelmente presente» ou «definitivamente ausente»' },
    { t: 'p', text: "Um array de `m` bits e `k` funções de hash. `add` põe `k` bits a 1; `mightContain` verifica se os `k` bits estão a 1. **Nunca há falsos negativos**; pode haver falsos positivos (os bits foram postos por outras chaves). Não se podem remover elementos (um bit pode pertencer a várias chaves); para isso existem Counting Bloom filters." },
    { t: 'viz', title: 'Inserções e consultas, incluindo um falso positivo', caption: 'O último passo procura automaticamente uma chave que nunca foi inserida mas passa no teste.', variants: [{ label: 'Bloom filter', kind: 'bloom' }] },
    { t: 'src', ref: 'BloomFilter.core', title: 'add e mightContain com double hashing' },
    { t: 'p', text: "Dimensionamento para `n` elementos e taxa de falsos positivos `p`: `m = −n·ln(p) / (ln 2)²` bits e `k = (m/n)·ln 2` funções. Para p = 1% são cerca de 9,6 bits por elemento e k ≈ 7. Dobrar a memória por elemento reduz p exponencialmente." },
    { t: 'callout', tone: 'real', title: 'Mundo real', text: "Cassandra, HBase e RocksDB guardam um Bloom filter por SSTable/HFile para evitar ler do disco ficheiros que de certeza não contêm a chave; CDNs evitam cachear objectos vistos uma só vez; Guava tem `BloomFilter`. O ganho vem de transformar o caso comum (chave ausente) em operação em memória." },
    { t: 'h', text: 'HyperLogLog: contar elementos distintos' },
    { t: 'p', text: "Intuição: hash uniforme; o maior número de zeros à esquerda observado estima o log₂ da cardinalidade (1 em 2^k hashes começa com k zeros). Para reduzir a variância, usa-se `m = 2^p` registos (um por prefixo de `p` bits), cada um com o máximo local, e combina-se com média harmónica. Erro-padrão ≈ `1,04/√m`: com p = 12 (4 KB), ~1,6%." },
    { t: 'src', ref: 'HyperLogLog.core', title: 'HyperLogLog: add e estimate' },
    { t: 'complexity', rows: [
      { op: 'HashSet de n elementos', avg: 'O(n) memória', worst: 'exacto', note: 'milhões de IDs: centenas de MB' },
      { op: 'Bloom filter', avg: '~10 bits/elemento (p = 1%)', worst: 'falsos positivos', note: 'add/consulta O(k)' },
      { op: 'HyperLogLog (p = 12)', avg: '4 KB fixos', worst: 'erro ~1,6%', note: 'união de HLLs = máximo por registo' },
    ] },
    { t: 'h', text: 'De onde vêm as fórmulas do Bloom filter' },
    { t: 'p', text: "Assume hashes uniformes e independentes. Cada inserção põe `k` bits; a probabilidade de um bit específico **continuar a 0** depois de `n` inserções é `(1 − 1/m)^(k·n) ≈ e^(−k·n/m)`. Um falso positivo acontece quando os `k` bits consultados estão todos a 1 por acaso: `p ≈ (1 − e^(−k·n/m))^k`. Há uma tensão em `k`: mais funções dão mais testes por consulta (bom), mas enchem o array mais depressa (mau). O mínimo está em `k = (m/n) · ln 2`, que é exactamente o ponto em que **metade dos bits está a 1**. Substituindo, obtém-se `m = −n · ln p / (ln 2)²`." },
    { t: 'code', title: 'Dimensionar a partir de n e p', code: `static long bits(long n, double p) {
    return (long) Math.ceil(-n * Math.log(p) / (Math.log(2) * Math.log(2)));
}
static int hashes(long m, long n) {
    return Math.max(1, (int) Math.round((double) m / n * Math.log(2)));
}
// n = 1 000 000, p = 0.01  ->  m = 9 585 059 bits (~1,2 MB), k = 7` },
    { t: 'complexity', title: 'Bits por elemento em função de p (k óptimo)', head: ['Falsos positivos', 'Memória', 'Funções de hash', 'Nota'], rows: [
      { op: 'p = 10%', avg: '~4,8 bits', worst: 'k ≈ 3', note: '' },
      { op: 'p = 1%', avg: '~9,6 bits', worst: 'k ≈ 7', note: 'o ponto de partida habitual' },
      { op: 'p = 0,1%', avg: '~14,4 bits', worst: 'k ≈ 10', note: 'cada factor 10 em p custa ~4,8 bits por elemento' },
    ] },
    { t: 'callout', tone: 'trap', title: 'Encher para lá do previsto', text: "O filtro é dimensionado para `n` elementos. Se inserires muito mais, não há erro nem excepção: a taxa de falsos positivos simplesmente **dispara** (com todos os bits a 1, responde «possivelmente presente» a tudo). Monitoriza a fracção de bits a 1: acima de ~50% já passaste o ponto de desenho. A solução é reconstruir maior, ou um Scalable Bloom filter, que acrescenta filtros novos com `p` cada vez mais apertado." },
    { t: 'h', text: 'k hashes a partir de dois' },
    { t: 'p', text: "Calcular `k` funções de hash independentes por operação seria caro. Kirsch e Mitzenmacher mostraram que basta calcular **duas**, `h1` e `h2`, e derivar as restantes como `g_i = h1 + i · h2 (mod m)`, sem piorar a taxa assintótica de falsos positivos. É o que faz o código do laboratório; forçar `h2` a ímpar evita o caso degenerado `h2 = 0`, em que as `k` posições coincidiriam. A Guava faz o mesmo a partir das duas metades de um Murmur3 de 128 bits." },
    { t: 'callout', tone: 'trap', title: 'Não reutilizes hashCode', text: "O `hashCode` de `String` ou `Integer` é previsível e mal distribuído nos bits altos; usado directamente, dá posições correlacionadas e mais falsos positivos do que a fórmula promete. Usa um hash com boa difusão (Murmur3, xxHash) ou, no mínimo, uma mistura final como a do laboratório. Com chaves controladas por um adversário, usa um hash com chave secreta (SipHash)." },
    { t: 'h', text: 'Variantes do Bloom filter' },
    { t: 'list', items: [
      "**Counting Bloom filter**: contadores pequenos (tipicamente 4 bits) em vez de bits; `remove` decrementa. Custa cerca de 4× a memória.",
      "**Cuckoo filter**: guarda impressões digitais curtas numa tabela de cuckoo hashing. Suporta remoção e, para taxas de falsos positivos abaixo de ~3%, usa menos espaço que um Bloom filter.",
      "**Blocked Bloom filter**: os `k` bits de uma chave ficam todos no mesmo bloco do tamanho de uma linha de cache: uma só falha de cache por consulta, à custa de uma taxa de falsos positivos ligeiramente pior.",
      "**Bloom filters fundíveis**: dois filtros com o mesmo `m` e as mesmas funções unem-se com um OR bit a bit. Útil para agregar filtros construídos em máquinas diferentes.",
      "**Count-Min Sketch**: a mesma ideia com contadores e mínimo, para estimar **frequências** em vez de pertença (módulo de heavy hitters).",
    ] },
    { t: 'h', text: 'HyperLogLog passo a passo' },
    { t: 'p', text: "Com `p = 12` há `m = 4096` registos. Para cada elemento calcula-se um hash de 64 bits: os **12 bits altos** escolhem o registo; nos 52 restantes conta-se a posição do **primeiro bit a 1** (o `rank`). O registo guarda o maior rank que já viu. Ver um rank de 10 num registo sugere que passaram por ele cerca de 2¹⁰ elementos distintos, porque só 1 em cada 2¹⁰ hashes começa com nove zeros." },
    { t: 'p', text: "Um só registo seria uma estimativa muito ruidosa (um único hash «com sorte» duplica-a). Dividir o fluxo por `m` registos e combinar com a **média harmónica**, que é pouco sensível a valores extremos, dá a estimativa `E = α · m² / Σ 2^(−registo)`, com `α` uma constante de correcção de enviesamento (≈ 0,7213 para `m` grande). Como elementos repetidos produzem sempre o mesmo hash, nunca alteram um registo: é por isso que conta **distintos**." },
    { t: 'list', items: [
      "**Cardinalidades pequenas**: com muitos registos ainda a zero, a fórmula sobrestima. Usa-se a **contagem linear**: `m · ln(m / zeros)`. É o ramo `e <= 2.5 * m` do código.",
      "**Memória**: um rank cabe em 6 bits (hash de 64 bits). O laboratório usa um `byte` por registo por simplicidade (4 KB com p = 12); o Redis usa 2¹⁴ registos de 6 bits, 12 KB, com erro-padrão `1,04 / √16384 ≈ 0,81%`.",
      "**O erro é relativo e não depende de n**: 0,81% tanto em mil como em mil milhões de distintos. O erro-padrão é um desvio-padrão, não um máximo: uma estimativa concreta pode falhar por 2 ou 3 vezes esse valor.",
      "**HyperLogLog++** (Google): hash de 64 bits, correcção de enviesamento empírica para cardinalidades intermédias e representação esparsa enquanto há poucos elementos.",
    ] },
    { t: 'callout', tone: 'trap', title: 'O que o HyperLogLog não faz', text: "Não responde a «este elemento já foi visto?» (não é um filtro), não remove elementos (o máximo não tem inverso, o mesmo problema da Fenwick com mínimos), e não faz janelas deslizantes por subtracção. **Intersecções** por inclusão-exclusão (`|A| + |B| − |A ∪ B|`) funcionam mal quando a intersecção é pequena face aos conjuntos: o erro absoluto das estimativas grandes engole o resultado." },
    { t: 'h', text: 'Quando não usar' },
    { t: 'list', items: [
      "**Conjunto pequeno**: até dezenas ou centenas de milhares de elementos, um `HashSet` (ou um `BitSet`, se os ids forem inteiros densos) é exacto, simples e cabe em memória.",
      "**O erro tem consequências**: facturação, saldos, limites legais. Aproximação serve para painéis, capacidade, deduplicação com confirmação, não para contas.",
      "**Um falso positivo é caro**: o Bloom filter só compensa quando «possivelmente presente» leva a uma verificação exacta barata o suficiente.",
      "**Precisas de enumerar os elementos**: nenhuma destas estruturas guarda as chaves.",
    ] },
    { t: 'usecase', title: 'Utilizadores únicos por dia e deduplicação de notificações', context: 'O Pede Aqui quer o número de clientes únicos por zona e dia, e evitar enviar a mesma promoção duas vezes ao mesmo cliente.', problem: 'Um `HashSet` por zona e dia ocupa memória proporcional aos utilizadores; o histórico de promoções enviadas tem milhões de entradas.', solution: 'Contagem de únicos com HyperLogLog (Redis `PFADD/PFCOUNT`, 12 KB por chave e erro ~0,81%); como é fundível (`PFMERGE`), obtêm-se semanas e cidades por união. Para promoções: Bloom filter como pré-filtro, e confirmação exacta na base de dados apenas quando o filtro diz «possivelmente enviada».', rejected: ['COUNT(DISTINCT) por pedido: correcto mas caro em tabelas grandes.', 'Decidir só pelo Bloom filter: falsos positivos fariam saltar promoções legítimas.'] },
    { t: 'interview', level: 'Difícil', title: 'URLs maliciosos: pertença com pouca memória', statement: 'Tens 100 milhões de URLs maliciosos conhecidos e um browser com pouca memória. Como decide, rapidamente, se um URL visitado é suspeito?', steps: [
      { title: 'Clarificar requisitos', text: "Latência baixa por consulta, memória do cliente limitada, tolerância a falsos positivos (revalidar no servidor) mas **não** a falsos negativos (deixar passar malware)." },
      { title: 'Estimar a opção exacta', text: "100 M URLs × ~50 bytes ≈ 5 GB. Inviável no cliente." },
      { title: 'Bloom filter encaixa', text: "Sem falsos negativos; falsos positivos tratados por uma consulta ao servidor. Com p = 1%: ~9,6 bits × 100 M ≈ 120 MB. Com p = 5%, cerca de 62 MB." },
      { title: 'Fluxo completo', text: "1) Bloom local diz «ausente»: seguro, nada a fazer. 2) Diz «possivelmente presente»: pede ao servidor a verificação exacta. Tráfego ao servidor ≈ p + verdadeiros positivos." },
      { title: 'Actualizações', text: "Bloom filter não remove: lançar versões periódicas (rebuild) e deltas de adição; ou Cuckoo filter, que suporta remoção." },
    ], complexity: 'Consulta O(k), memória ~ n·1,44·log₂(1/p) bits.', followups: ['Como redimensionar? (Scalable Bloom filter ou reconstruir)', 'Qual a diferença para um Cuckoo filter?'] },
    { t: 'interview', level: 'Médio', title: 'Clientes únicos nos últimos 7 dias, por zona', statement: 'O painel mostra, para cada uma de 300 zonas, o número de clientes distintos que fizeram pedidos nos últimos 7 dias, actualizado ao longo do dia. Há dezenas de milhões de pedidos por semana. Como o calculas com pouca memória?', steps: [
      { title: 'Clarificar a exactidão', text: "É um painel de operações: um erro de ~1% é aceitável? Se sim, abre-se a porta a estruturas aproximadas. Se fosse para pagar comissões, não." },
      { title: 'Custo da versão exacta', text: "Um `HashSet` de ids por zona e por dia cresce com o número de clientes, e a união de 7 dias obriga a percorrer os 7 conjuntos. `COUNT(DISTINCT)` na base de dados a cada actualização do painel é uma leitura pesada repetida." },
      { title: 'Um HyperLogLog por (zona, dia)', text: "Cada pedido faz `add(clienteId)` no HLL da sua zona e do dia corrente: O(1), memória fixa. 300 zonas × 7 dias × 12 KB ≈ 25 MB no total, independentemente do volume." },
      { title: 'A janela faz-se por união, não por subtracção', text: "Os 7 dias obtêm-se fundindo os 7 HLL diários: máximo registo a registo. Um cliente que comprou em três dias conta uma vez, porque produz o mesmo hash nos três. À meia-noite descarta-se o dia mais antigo e cria-se um novo; nunca é preciso «remover» nada.", code: `static byte[] merge(byte[] a, byte[] b) {          // registos de dois HLL com o mesmo p
    byte[] out = new byte[a.length];
    for (int i = 0; i < a.length; i++) out[i] = (byte) Math.max(a[i], b[i]);
    return out;
}` },
      { title: 'Limites a dizer em voz alta', text: "A granularidade da janela é o dia (ou a hora, com mais sketches). O total da cidade é a união das zonas, não a soma (um cliente pode comprar em duas zonas). «Clientes que compraram na zona A **e** na B» não sai bem daqui." },
    ], complexity: 'O(1) por pedido; consulta O(dias · m) para fundir; memória O(zonas · dias · m), independente do número de clientes.', followups: ['E se pedirem «últimos 60 minutos» ao minuto? (um sketch por minuto e fusão de 60; ou aceitar granularidade maior)', 'Como validar o erro em produção? (comparar periodicamente com um `COUNT(DISTINCT)` exacto numa amostra de zonas)'] },
    { t: 'quiz', questions: [
      { q: 'Um Bloom filter diz «ausente». Pode a chave ter sido inserida?', options: ['Sim, com probabilidade p', 'Não: não há falsos negativos', 'Só se houve colisão', 'Depende de k'], answer: 1, why: 'Inserir põe todos os k bits a 1; se algum está a 0, a chave nunca foi inserida.' },
      { q: 'Com HyperLogLog, como se obtém a união de dois conjuntos?', options: ['Somar as estimativas', 'Máximo por registo', 'Reconstruir do zero', 'Não é possível'], answer: 1, why: 'O registo guarda o máximo observado por prefixo; a união é o máximo registo a registo.' },
      { q: 'Num Bloom filter dimensionado com o `k` óptimo e cheio até ao `n` previsto, que fracção dos bits está a 1?', options: ['Cerca de 10%', 'Cerca de metade', 'Quase todos', 'Depende só de k'], answer: 1, why: 'O `k` óptimo, `(m/n)·ln 2`, é exactamente o que deixa cada bit a 0 com probabilidade 1/2. Muito acima de metade significa que o filtro foi enchido para lá do previsto.' },
      { q: 'Qual destas operações o HyperLogLog suporta bem?', options: ['Remover um elemento', 'Testar se um elemento foi visto', 'Unir as contagens de dois dias sem contar clientes repetidos', 'Intersecção exacta de dois conjuntos'], answer: 2, why: 'A união é o máximo registo a registo e não perde precisão. Remoção e pertença não existem; a intersecção só por inclusão-exclusão, com erro grande.' },
    ] },
    { t: 'sources', items: [
      { label: 'Fan et al. (2014), Cuckoo Filter: Practically Better Than Bloom', url: 'https://www.cs.cmu.edu/~dga/papers/cuckoo-conext2014.pdf' },
      { label: 'Heule, Nunkesser, Hall (2013), HyperLogLog in Practice (HLL++)', url: 'https://research.google/pubs/hyperloglog-in-practice-algorithmic-engineering-of-a-state-of-the-art-cardinality-estimation-algorithm/' },
      { label: 'Guava: BloomFilter', url: 'https://guava.dev/releases/snapshot-jre/api/docs/com/google/common/hash/BloomFilter.html' },
      { label: 'Bloom (1970), Space/Time Trade-offs in Hash Coding with Allowable Errors', url: 'https://dl.acm.org/doi/10.1145/362686.362692' },
      { label: 'Flajolet et al. (2007), HyperLogLog', url: 'https://algo.inria.fr/flajolet/Publications/FlFuGaMe07.pdf' },
      { label: 'Kirsch & Mitzenmacher, Less Hashing, Same Performance', url: 'https://www.eecs.harvard.edu/~michaelm/postscripts/rsa2008.pdf' },
      { label: 'Redis: HyperLogLog', url: 'https://redis.io/docs/latest/develop/data-types/probabilistic/hyperloglogs/' },
      { label: 'Apache Cassandra (documentação)', url: 'https://cassandra.apache.org/doc/latest/' },
    ] },
  ],
}
