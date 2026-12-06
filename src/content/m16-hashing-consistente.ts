import type { Module } from '../types'
export const m16: Module = {
  id: 'hashing-consistente', part: 'Parte 5 · Estruturas avançadas', title: 'Hashing consistente e partilha de dados', icon: '⭕', minutes: 45,
  summary: 'Distribuir chaves por nós movendo o mínimo ao adicionar/remover, com nós virtuais.',
  blocks: [
    { t: 'p', text: "Para distribuir chaves por `N` servidores (shards, caches), a solução ingénua é `servidor = hash(chave) mod N`. Se `N` muda, **quase todas as chaves mudam de servidor**: com N=4→5, só ~20% ficam no sítio. Numa cache, isso é uma avalanche de misses; num armazenamento, uma migração massiva." },
    { t: 'p', text: "No **hashing consistente** (Karger et al., 1997) tanto os nós como as chaves são mapeados para o mesmo anel de hashes. Uma chave pertence ao primeiro nó encontrado no sentido horário. Adicionar um nó só retira chaves ao seu sucessor; remover um nó só passa as suas chaves ao sucessor: move-se em média `1/N` das chaves." },
    { t: 'viz', title: 'Anel com 3 nós × 4 vnodes; entra o nó D', caption: 'Pontos grandes: vnodes; pequenos: chaves coloridas pelo dono. Com contorno: chaves que mudaram de dono.', variants: [{ label: 'Hashing consistente', kind: 'ring' }] },
    { t: 'h', text: 'Nós virtuais (vnodes)' },
    { t: 'p', text: "Com um ponto por nó, a distribuição é desigual (arcos de tamanhos aleatórios). Cada servidor ocupa **vários pontos** no anel (por exemplo, 100–256), o que uniformiza a carga e permite pesos diferentes (mais vnodes a máquinas maiores). Ao falhar um nó, a sua carga espalha-se por muitos vizinhos em vez de sobrecarregar um só." },
    { t: 'src', ref: 'ConsistentHashRing.core', title: 'Anel com TreeMap e vnodes' },
    { t: 'callout', tone: 'trap', title: 'Qualidade do hash', text: "A função tem de espalhar bem as chaves e os vnodes. Hashes fracos (o `String.hashCode`) em chaves sequenciais criam agrupamentos. Usa um hash com boa difusão (Murmur3, xxHash, ou SHA-256 truncado se precisares de resistência a adversários). O código acima aplica uma mistura final tipo MurmurHash." },
    { t: 'complexity', rows: [
      { op: '`nodeFor(key)`', avg: 'O(log(N·v))', worst: 'O(log(N·v))', note: 'pesquisa `ceilingEntry` num TreeMap' },
      { op: '`addNode` / `removeNode`', avg: 'O(v log(N·v))', worst: '—', note: 'v inserções/remoções; migrar ~1/N das chaves' },
      { op: 'Variante: rendezvous (HRW)', avg: 'O(N) por chave', worst: '—', note: 'sem anel; simples; bom para N pequeno' },
      { op: 'Variante: jump consistent hash', avg: 'O(log N)', worst: '—', note: 'sem memória; só adiciona/remove o último nó' },
    ] },
    { t: 'callout', tone: 'real', title: 'Mundo real', text: "Dynamo (Amazon, 2007) e Cassandra particionam dados num anel com vnodes; clientes Memcached (ketama) distribuem chaves por servidores de cache; balanceadores usam-no para afinidade de sessão; CDNs encaminham pedidos por URL para o mesmo nó. Redis Cluster usa outra abordagem: 16 384 *hash slots* atribuídos a nós." },
    { t: 'h', text: 'A conta: quantas chaves se movem' },
    { t: 'p', text: "Com `hash mod N`, uma chave fica no mesmo servidor ao passar de `N` para `N + 1` só se `h mod N == h mod (N + 1)`. Para hashes uniformes isso acontece com probabilidade de cerca de `1 / (N + 1)`: **quanto maior o cluster, pior**. Com hashing consistente, o nó novo fica com cerca de `1 / (N + 1)` do anel e só essas chaves mudam." },
    { t: 'complexity', title: 'Fracção de chaves que muda de servidor ao acrescentar um nó', head: ['Mudança', 'hash mod N', 'Anel', 'Nota'], rows: [
      { op: '4 → 5 nós', avg: 'mod N: ~80%', worst: 'anel: ~20%', note: '' },
      { op: '6 → 7 nós', avg: 'mod N: ~86%', worst: 'anel: ~14%', note: 'o caso do Pede Aqui' },
      { op: '99 → 100 nós', avg: 'mod N: ~99%', worst: 'anel: ~1%', note: 'o mínimo possível é 1/(N+1): o nó novo tem de receber a sua parte' },
    ] },
    { t: 'p', text: "O valor do anel é o **mínimo teórico**: para a carga ficar equilibrada, o nó novo tem de receber `1 / (N + 1)` das chaves, e nenhuma outra precisa de se mover. Qualquer esquema que mova só isso chama-se consistente; o anel é apenas a forma mais conhecida de o conseguir." },
    { t: 'h', text: 'O anel em Java, linha a linha' },
    { t: 'p', text: "O anel não precisa de ser um círculo em memória: é um `TreeMap<Integer, String>` de posição para nó. «Primeiro nó no sentido horário» é `ceilingEntry(hash)`, a menor posição maior ou igual ao hash, em O(log n) na árvore vermelho-preta. Quando o hash é maior que todas as posições, `ceilingEntry` devolve `null` e a volta ao círculo faz-se com `firstEntry()`. O intervalo completo dos `int`, incluindo negativos, serve de espaço de hashes: a ordem natural dos inteiros já define o sentido do anel." },
    { t: 'list', items: [
      "**Colisões de vnodes**: se dois vnodes derem a mesma posição, `ring.put` substitui silenciosamente o primeiro, e um `removeNode` posterior pode apagar o vnode do outro servidor. Com hash de 32 bits e alguns milhares de vnodes a probabilidade é pequena mas não nula; em produção usa-se um hash de 64 bits ou detecta-se a colisão ao inserir.",
      "**Concorrência**: `TreeMap` não é thread-safe e o anel é lido em todos os pedidos. Como as alterações são raras, o padrão é **copy-on-write**: construir um `TreeMap` novo e trocar uma referência `volatile`; as leituras nunca bloqueiam. A alternativa é `ConcurrentSkipListMap`, que tem `ceilingEntry` e é concorrente (módulo de skip lists).",
      "**Mais rápido que a árvore**: como o anel muda pouco, um array ordenado de posições com pesquisa binária dá o mesmo O(log n) com muito melhor localidade de cache.",
      "**Todos os clientes têm de concordar**: mesmo hash, mesma lista de nós, mesmo número de vnodes. Dois clientes com visões diferentes do anel enviam a mesma chave para servidores diferentes; a lista de membros tem de vir de uma fonte única (configuração, serviço de descoberta).",
    ] },
    { t: 'h', text: 'Quantos vnodes?' },
    { t: 'p', text: "Com um ponto por nó, os arcos têm tamanhos muito desiguais: é normal um nó ficar com o dobro ou o triplo da carga de outro. Com `v` vnodes por nó, a carga de cada nó é a soma de `v` arcos pequenos e o desvio relativo decresce aproximadamente com `1/√v`: quadruplicar os vnodes reduz o desequilíbrio para metade. O custo é memória e tempo de pesquisa (`N · v` entradas no mapa), e mais intervalos para gerir quando um nó entra ou sai. Mede a distribuição com as tuas chaves reais em vez de confiar num número mágico." },
    { t: 'callout', tone: 'info', title: 'Carga limitada', text: "Mesmo com muitos vnodes, uma chave muito pedida pode sobrecarregar um nó. O **hashing consistente com cargas limitadas** (Mirrokni, Thorup e Zadimoghaddam) impõe um tecto por nó, por exemplo 1,25× a carga média; se o dono natural estiver cheio, o pedido segue para o nó seguinte no anel. Mantém quase toda a estabilidade e garante que nenhum nó passa do tecto." },
    { t: 'h', text: 'Alternativas sem anel' },
    { t: 'p', text: "**Rendezvous hashing** (highest random weight): para cada chave calcula-se uma pontuação por nó, `hash(chave, nó)`, e ganha a maior. Se um nó sai, só as chaves em que ele ganhava mudam (para o segundo classificado); se entra, só ganha aquelas em que tem a maior pontuação. Não há anel nem vnodes, a distribuição é uniforme por construção, e as `R` maiores pontuações dão directamente as réplicas. O preço é O(N) por chave." },
    { t: 'p', text: "**Jump consistent hash**: uma função de poucas linhas que mapeia uma chave para um de `N` buckets numerados, sem memória nenhuma e com distribuição praticamente perfeita. A limitação é estrutural: os buckets são `0..N−1`, por isso só se pode acrescentar ou retirar o **último**. Serve para shards numerados de armazenamento; não serve para um conjunto de caches em que qualquer nó pode falhar." },
    { t: 'code', title: 'Rendezvous e jump hash', code: `// Rendezvous (HRW): ganha o nó com maior pontuação para esta chave
String rendezvous(String key, List<String> nodes) {
    String best = null;
    long bestScore = Long.MIN_VALUE;
    for (String n : nodes) {
        long s = mix((key + "|" + n).hashCode());   // ilustração; em produção, hash de 64 bits sobre os bytes
        if (best == null || s > bestScore) { best = n; bestScore = s; }
    }
    return best;
}

static long mix(long z) {                       // finalizador do SplitMix64
    z = (z ^ (z >>> 30)) * 0xbf58476d1ce4e5b9L;
    z = (z ^ (z >>> 27)) * 0x94d049bb133111ebL;
    return z ^ (z >>> 31);
}

// Jump consistent hash (Lamping & Veach): bucket em [0, buckets)
int jump(long key, int buckets) {
    long b = -1, j = 0;
    while (j < buckets) {
        b = j;
        key = key * 2862933555777941757L + 1;
        j = (long) ((b + 1) * ((double) (1L << 31) / (double) ((key >>> 33) + 1)));
    }
    return (int) b;
}` },
    { t: 'h', text: 'Do algoritmo ao sistema' },
    { t: 'list', items: [
      "**Mover a chave não move os dados.** Numa cache, a chave que mudou de dono é simplesmente um miss. Num armazenamento, o nó novo tem de **receber** os intervalos que passou a deter antes de responder por eles; durante a transferência, as leituras continuam a ir ao dono antigo.",
      "**Partições fixas como camada intermédia**: em vez de mapear chaves directamente para nós, mapeá-las para um número fixo de partições (`hash mod P`, com `P` constante) e manter uma tabela partição → nó. Rebalancear é mover partições inteiras e actualizar a tabela. É o desenho do Redis Cluster (16 384 slots) e de muitos sistemas de armazenamento: operacionalmente mais previsível que o anel.",
      "**Onde o `mod N` ainda morde**: o particionador por omissão do Kafka escolhe a partição com `hash(chave) mod númeroDePartições`. Aumentar as partições de um tópico muda o destino das chaves e quebra a garantia de ordem por chave para mensagens antigas e novas.",
      "**Chaves quentes**: nenhum esquema de hashing resolve uma única chave com 30% do tráfego. Isso trata-se com cache local à frente, réplicas de leitura dessa chave, ou dividindo-a em sub-chaves.",
      "**Detecção de falhas**: decidir que um nó «saiu» é um problema à parte (timeouts, gossip, coordenador). Retirar um nó cedo demais por uma falha de rede passageira causa migrações em vaivém; por isso os sistemas reais distinguem ausência temporária de saída definitiva.",
    ] },
    { t: 'callout', tone: 'tip', title: 'Quando o simples chega', text: "Se o número de nós é fixo, ou se muda uma vez por ano com janela de manutenção, `hash mod N` é mais simples, mais rápido e perfeitamente uniforme. Hashing consistente justifica-se quando os nós entram e saem em funcionamento e o custo de mover chaves (misses, migração) é alto." },
    { t: 'usecase', title: 'Cache de menus por restaurante, em 6 nós', context: 'O Pede Aqui tem 6 nós de cache e quer escalar para 7 na época alta (Natal, Dia dos Namorados) sem apagar a cache.', problem: 'Com `hash mod N`, passar de 6 a 7 nós invalida ~86% das chaves e dispara a carga na base de dados.', solution: 'Hashing consistente com 128 vnodes por nó no cliente da cache. O novo nó recebe cerca de 1/7 das chaves; as restantes ~86% continuam a acertar. Repor `removeNode` ao reduzir.', rejected: ['`hash mod N` com aquecimento manual: operação frágil e janela de picos de miss.', 'Redis Cluster: boa alternativa se se aceitar a gestão do cluster e o resharding por slots.'] },
    { t: 'interview', level: 'Difícil', title: 'Desenhar a distribuição de chaves para uma cache distribuída', statement: 'Tens `N` servidores de cache que podem entrar e sair. Como encaminhas chaves para minimizar misses quando N muda?', steps: [
      { title: 'A solução simples e o seu defeito', text: "`hash(key) % N`. Custo: com N→N+1, a fracção de chaves que muda é `N/(N+1)`." },
      { title: 'Propriedade que quero', text: "**Monotonicidade/estabilidade**: ao adicionar um nó, as chaves só se movem **para** o novo nó; ao remover, só saem as do nó removido." },
      { title: 'O anel', text: "Hash em `[0, 2³²)` tratado como círculo. Nós e chaves no mesmo espaço. Dono = primeiro nó com posição ≥ hash(chave), com volta ao início. Estrutura: árvore ordenada (`TreeMap.ceilingEntry`)." },
      { title: 'Distribuição desigual → vnodes', text: "Cada nó com v pontos. Com v ≈ 100, o desvio da carga cai para poucos %; permite também pesos por capacidade." },
      { title: 'Código', text: 'Anel completo em poucas linhas, testado.', ref: 'ConsistentHashRing.core' },
      { title: 'Réplicas e falhas', text: "Para tolerar falhas guarda cada chave nos próximos R nós distintos no anel (preference list do Dynamo). Atenção aos vnodes do mesmo servidor: saltar vnodes do mesmo nó físico." },
    ], complexity: 'Lookup O(log(N·v)); mover ~1/N das chaves por alteração.', followups: ['Como lidas com chaves quentes (hot keys)? (replicar a chave quente, ou dividir com sufixos)', 'Qual a diferença para rendezvous hashing?'] },
    { t: 'quiz', questions: [
      { q: 'Que fracção das chaves muda de dono, em média, ao acrescentar o 6.º nó num anel consistente equilibrado?', options: ['Todas', 'Cerca de 1/6', 'Cerca de 1/2', 'Nenhuma'], answer: 1, why: 'O novo nó assume ~1/N do espaço de hashes; as restantes chaves ficam onde estavam.' },
      { q: 'Para que servem os nós virtuais?', options: ['Cifrar chaves', 'Uniformizar a distribuição e espalhar a carga em caso de falha', 'Reduzir latência de rede', 'Evitar colisões de hash'], answer: 1, why: 'Muitos pontos por nó reduzem a variância dos arcos e distribuem a carga do nó que falha.' },
      { q: 'Com `hash mod N`, ao passar de 9 para 10 servidores, que fracção aproximada das chaves **fica** no mesmo servidor?', options: ['~90%', '~50%', '~10%', '0%'], answer: 2, why: 'Uma chave fica se `h mod 9 == h mod 10`, o que acontece para cerca de 1 em cada 10 hashes. Com hashing consistente seria o inverso: ~90% ficam.' },
      { q: 'No anel implementado com `TreeMap`, o que acontece quando o hash da chave é maior do que todas as posições de vnodes?', options: ['Lança excepção', '`ceilingEntry` devolve `null` e usa-se `firstEntry()`: a volta ao círculo', 'A chave fica sem dono', 'Escolhe-se um nó aleatório'], answer: 1, why: 'O anel é circular: depois da última posição vem a primeira. É o único caso especial do lookup.' },
      { q: 'Qual a principal limitação do jump consistent hash?', options: ['Distribuição muito desigual', 'Gasta muita memória', 'Os buckets são numerados 0..N−1: só se pode acrescentar ou remover o último', 'É O(N) por chave'], answer: 2, why: 'Não há identidade de nó, só um índice. Serve para shards numerados; não para um conjunto em que qualquer nó pode sair.' },
    ] },
    { t: 'sources', items: [
      { label: 'Mirrokni, Thorup, Zadimoghaddam (2016), Consistent Hashing with Bounded Loads', url: 'https://arxiv.org/abs/1608.01350' },
      { label: 'Rendezvous hashing (visão geral)', url: 'https://en.wikipedia.org/wiki/Rendezvous_hashing' },
      { label: 'Java SE 25: TreeMap (ceilingEntry, firstEntry)', url: 'https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/TreeMap.html' },
      { label: 'Karger et al. (1997), Consistent Hashing and Random Trees', url: 'https://dl.acm.org/doi/10.1145/258533.258660' },
      { label: 'DeCandia et al. (2007), Dynamo: Amazon’s Highly Available Key-value Store', url: 'https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf' },
      { label: 'Lamping & Veach (2014), A Fast, Minimal Memory, Consistent Hash Algorithm (jump hash)', url: 'https://arxiv.org/abs/1406.2294' },
      { label: 'Redis Cluster specification (hash slots)', url: 'https://redis.io/docs/latest/operate/oss_and_stack/reference/cluster-spec/' },
    ] },
  ],
}
