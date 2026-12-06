import type { Module } from '../types'
export const m32: Module = {
  id: 'design-sistemas', part: 'Parte 5 · Estruturas avançadas', title: 'Design de sistemas com estas estruturas', icon: '🏗️', minutes: 60,
  summary: 'Leaderboard, autocompletar e feed: como as estruturas se combinam e onde se escolhe o armazenamento.',
  blocks: [
    { t: 'p', text: "Em entrevista de design, a resposta forte nomeia **a estrutura de dados que sustenta o requisito**, não só componentes (cache, fila). Este módulo percorre três sistemas clássicos e liga cada um ao que já viste." },
    { t: 'h', text: '1. Leaderboard (classificação em tempo real)' },
    { t: 'p', text: "Requisitos: actualizar a pontuação, top-K, posição de um jogador. Um `HashMap` dá acesso por nome O(1); um `TreeSet` ordenado por (pontuação ↓, nome) dá top-K em O(K) e inserção em O(log n). Ao actualizar, **remove a entrada antiga antes de inserir a nova**." },
    { t: 'src', ref: 'Leaderboard.core', title: 'Leaderboard em memória (HashMap + TreeSet)' },
    { t: 'callout', tone: 'trap', title: 'rank() é O(n) neste código', text: "`headSet(e).size()` percorre os elementos anteriores. Com milhões de jogadores é inaceitável. Alternativas: árvore balanceada com **contagem de subárvores** (order statistic tree, O(log n)) ou **Redis Sorted Set**, que dá `ZADD`, `ZREVRANK`, `ZRANGE` em O(log n) usando uma skip list com larguras (módulo 17)." },
    { t: 'h', text: '2. Autocompletar (typeahead)' },
    { t: 'list', items: [
      "**Trie** (módulo 9) com os top-K termos pré-calculados em cada nó: consulta O(tamanho do prefixo).",
      "**Actualização** em lote (offline, a partir de logs agregados com Count-Min / Misra-Gries) e não a cada pesquisa.",
      "**Cache** dos prefixos curtos (muito frequentes) no cliente e na borda; só os prefixos longos chegam ao servidor.",
      "**Partição** por prefixo (ou hashing consistente, módulo 16) quando a trie não cabe numa máquina.",
    ] },
    { t: 'h', text: '3. Feed de actividade' },
    { t: 'list', items: [
      "**Fan-out na escrita** (empurrar o post para a caixa de cada seguidor): leitura O(1), escrita cara para contas com milhões de seguidores.",
      "**Fan-out na leitura** (agregar ao ler): escrita barata, leitura cara.",
      "**Híbrido**: empurrar para a maioria; para contas enormes, puxar no momento da leitura e fundir (merge de k listas ordenadas com min-heap, módulo 8).",
      "Estrutura por utilizador: lista ordenada por tempo (Redis list/sorted set) com tamanho limitado.",
    ] },
    { t: 'complexity', rows: [
      { op: 'Leaderboard: setScore', avg: 'O(log n)', worst: 'O(log n)', note: 'HashMap + TreeSet' },
      { op: 'Leaderboard: top(K)', avg: 'O(K)', worst: 'O(K)', note: 'iterar o TreeSet' },
      { op: 'Leaderboard: rank', avg: 'O(n)', worst: 'O(n)', note: 'O(log n) com árvore de contagens ou ZSET' },
      { op: 'Typeahead (trie com top-K)', avg: 'O(p)', worst: 'O(p)', note: 'p = tamanho do prefixo; memória é o custo' },
      { op: 'Feed: merge de k listas', avg: 'O(n log k)', worst: 'O(n log k)', note: 'min-heap com k cabeças' },
    ] },
    { t: 'h', text: 'Um guião para a entrevista de design' },
    { t: 'list', items: [
      "**1. Requisitos**: que operações, com que frequência relativa (leituras contra escritas), que latência, que consistência é aceitável (o ranking pode estar 2 segundos atrasado?).",
      "**2. Ordem de grandeza**: número de entidades, operações por segundo, bytes por entidade. Decide se cabe numa máquina e em memória. Diz os pressupostos em voz alta; são estimativas, não medições.",
      "**3. Operações → estrutura**: para cada operação, que estrutura a torna barata. É aqui que este tutorial entra: a resposta «uso uma cache» não diz nada; «LRU com `HashMap` + lista duplamente ligada, O(1) por acesso» diz.",
      "**4. Onde vive o estado**: em memória do processo, num armazenamento partilhado em memória (Redis), ou em disco (B-tree ou LSM, módulo de skip list, B-tree e LSM). Qual é a **fonte de verdade** e o que é índice derivado, reconstruível.",
      "**5. O que parte primeiro**: chave quente, operação O(n) escondida, memória por utilizador, ponto único de falha. Propõe a mitigação e o que custa.",
    ] },
    { t: 'callout', tone: 'trap', title: 'Fonte de verdade e índices derivados', text: "O ZSET do ranking, a trie do autocompletar e a caixa do feed são **vistas derivadas** optimizadas para leitura. Podem perder-se e ser reconstruídas a partir da fonte de verdade (a base de dados transaccional ou o log de eventos). Desenhar como se a vista derivada fosse a verdade leva a perda de dados no primeiro reinício e a inconsistências quando a actualização dupla falha a meio." },
    { t: 'h', text: 'Leaderboard: rank em O(log n) sem Redis' },
    { t: 'p', text: "O `TreeSet` do JDK é uma árvore vermelho-preta **sem** contagem de subárvores, por isso não sabe quantos elementos estão antes de um dado nó sem os percorrer. Duas formas de obter rank em O(log n):" },
    { t: 'list', items: [
      "**Árvore com tamanhos** (*order statistic tree*): cada nó guarda o número de nós da sua subárvore. O rank é a soma dos tamanhos das subárvores à esquerda ao longo do caminho da raiz ao nó. Exige implementar a árvore (ou uma skip list com larguras, que é o que o ZSET faz).",
      "**Fenwick sobre as pontuações**: se a pontuação é um inteiro limitado (0 a 10⁶, por exemplo), um Fenwick de contagens por pontuação (módulo de range queries) dá «quantos jogadores têm mais pontos do que eu» com uma soma de prefixo. Não precisa de árvore balanceada.",
      "**Rank aproximado**: histograma de faixas de pontuação. Diz «estás no top 3%» em O(número de faixas) com memória fixa; para a maioria dos utilizadores é a informação que interessa.",
    ] },
    { t: 'code', title: 'Rank com Fenwick de contagens (pontuações inteiras em [0, MAX])', code: `// add(i, delta) e prefix(i) = soma de [0..i] são as operações do Fenwick do módulo de range queries
void setScore(String player, int s) {
    Integer old = score.put(player, s);      // Map<String, Integer>
    if (old != null) add(old, -1);
    add(s, +1);
}
int rank(String player) {                    // 1 = primeiro; empatados partilham a posição
    int s = score.get(player);
    return score.size() - prefix(s) + 1;     // jogadores com pontuação estritamente maior, mais um
}` },
    { t: 'p', text: "Dentro do Redis, um ZSET é uma **skip list mais uma tabela de hash**: a tabela dá a pontuação de um membro em O(1), a skip list mantém a ordem e, com a largura guardada em cada ligação, calcula a posição em O(log n). Conjuntos pequenos usam uma codificação compacta em lista (listpack) e só passam a skip list acima de um limiar configurável. `ZREVRANGE` está marcado como obsoleto desde o Redis 6.2; o equivalente actual é `ZRANGE` com a opção `REV`." },
    { t: 'h', text: 'Autocompletar: onde está o custo' },
    { t: 'list', items: [
      "**Memória da trie**: um `HashMap<Character, Node>` por nó custa dezenas de bytes por aresta em Java. Alternativas: array de filhos por nó (alfabeto pequeno), arrays ordenados com busca binária, ou uma estrutura comprimida (radix tree; FST, que também partilha sufixos e é o que o Lucene usa).",
      "**Top-K por nó**: guardar **ids** de termos, não as strings. O custo é nós × K × 4 bytes; para prefixos longos com um só termo abaixo, é desperdício, e pode guardar-se o top-K só até uma certa profundidade e percorrer a subárvore daí para baixo.",
      "**Construção do top-K**: de baixo para cima. O top-K de um nó é a fusão dos top-K dos filhos (merge de listas ordenadas, módulo de heaps), mais o próprio termo se o nó terminar uma palavra.",
      "**Actualização**: a trie servida é **imutável**; uma nova é construída em segundo plano e a referência é trocada de forma atómica (`volatile` ou `AtomicReference`). Leitores nunca vêem um estado a meio e não há locks no caminho de leitura.",
      "**Do lado do cliente**: *debounce* (esperar 100 a 200 ms sem teclas antes de pedir) e cancelar pedidos em curso reduzem a carga mais do que qualquer optimização do servidor.",
      "**Normalização**: minúsculas e remoção de acentos na indexação e na consulta, para que «matapa» e «Matapá» partilhem o mesmo caminho; guardar a forma original para mostrar.",
    ] },
    { t: 'h', text: 'Feed: os detalhes que decidem' },
    { t: 'list', items: [
      "**Assimetria**: fan-out na escrita custa uma escrita por seguidor. Uma conta com milhões de seguidores gera milhões de escritas por publicação; é por isso que o híbrido trata essas contas à parte.",
      "**Guardar ids, não conteúdo**: a caixa de cada utilizador é uma lista de ids de publicações, limitada (por exemplo, as últimas centenas). O conteúdo vem de uma cache por id; editar ou apagar uma publicação não obriga a tocar em todas as caixas.",
      "**Paginação por cursor**: `LIMIT/OFFSET` salta ou repete itens quando entram publicações novas entre duas páginas, e o custo cresce com o offset. Um cursor `(instante, id)` do último item visto dá páginas estáveis e custo constante.",
      "**Fusão na leitura**: as k listas (caixa pré-calculada mais as contas grandes seguidas) já estão ordenadas por tempo; um min-heap com k cabeças devolve os N mais recentes em O(N log k) sem ordenar tudo.",
      "**Deduplicação e «já visto»**: um conjunto de ids por sessão; em escala, um Bloom filter por utilizador (módulo de probabilísticas) aceita mostrar de menos em vez de repetir.",
    ] },
    { t: 'h', text: 'Do requisito à estrutura: tabela de consulta' },
    { t: 'list', items: [
      "**«Está perto de mim?»** → geohash ou quadtree (módulo de geo).",
      "**«Já processei este evento?»** → `HashSet` se couber; Bloom filter se não (falsos positivos, nunca falsos negativos).",
      "**«Quantos visitantes únicos?»** → HyperLogLog.",
      "**«Quais os mais frequentes agora?»** → Count-Min + Misra-Gries ou Space-Saving (módulo de heavy hitters).",
      "**«A que servidor pertence esta chave?»** → hashing consistente, para que mudar o número de nós mova poucas chaves.",
      "**«Guardar em memória só o que é mais usado»** → LRU ou LFU com admissão TinyLFU (módulo de cache).",
      "**«Executar isto daqui a 30 minutos»** → min-heap por instante de execução (`DelayQueue` no JDK) ou sorted set com o instante como score.",
      "**«Limitar pedidos por cliente»** → token bucket ou contador deslizante (módulo de rate limiting).",
      "**«Muitas escritas, leituras por chave ou intervalo»** → LSM-tree; **leituras por intervalo com escritas moderadas** → B-tree.",
      "**«Estes dois utilizadores estão no mesmo grupo?»** com grupos que só se juntam → Union-Find.",
    ] },
    { t: 'callout', tone: 'tip', title: 'Chaves quentes', text: "Qualquer estrutura partilhada tem distribuição desigual: um restaurante popular, um prefixo de uma letra, uma conta com milhões de seguidores. Pergunta sempre «o que acontece à chave mais pedida?». As respostas habituais são cache local com expiração curta, réplicas de leitura, e tratar os casos extremos por um caminho diferente (como o feed híbrido)." },
    { t: 'callout', tone: 'real', title: 'Mundo real', text: "Redis ZSET em tabelas de jogos; Elasticsearch com *completion suggester* (FST) em pesquisa; o Twitter/X descreveu o modelo híbrido de timeline; o Instagram e o Facebook fazem o mesmo com caches em memória." },
    { t: 'usecase', title: 'Ranking de estafetas por avaliação semanal', context: "O Pede Aqui dá bónus aos 10 melhores estafetas da semana e mostra a cada um a sua posição.", problem: "Milhares de actualizações por minuto e consultas de posição frequentes.", solution: "Redis Sorted Set por semana, `ZINCRBY` por entrega avaliada, `ZREVRANGE 0 9` para o top 10 e `ZREVRANK` para a posição, tudo O(log n). Persistir em PostgreSQL ao fecho da semana (a fonte de verdade para pagamentos).", rejected: ["`ORDER BY score DESC` em PostgreSQL a cada consulta: varrimento e ordenação repetidos sob carga.", "Lista Java em memória por instância: cada instância veria uma classificação diferente."] },
    { t: 'interview', level: 'Médio', title: 'Design de leaderboard', statement: "Desenha um leaderboard com `setScore`, `top(k)` e `rank(player)` para 10 milhões de jogadores.", steps: [
      { title: 'Requisitos e escala', text: "Leitura de top-K muito frequente; posição individual frequente; actualizações contínuas. 10⁷ jogadores cabem em memória (~1 GB)." },
      { title: 'Estruturas candidatas', text: "Vector ordenado: inserir O(n). `HashMap + TreeSet`: update O(log n), top O(K), rank O(n). Árvore com contagens: tudo O(log n)." },
      { title: 'Recomendação', text: "Redis Sorted Set: já implementa a árvore com larguras (skip list) e persistência. Código em memória só se não puderes ter Redis." },
      { title: 'Código base', text: "Remover a entrada antiga antes de inserir.", ref: 'Leaderboard.core' },
      { title: 'Empates', text: "Chave composta (pontuação ↓, nome ↑) para ordem total e determinística." },
      { title: 'Escala adicional', text: "Particionar por região/temporada; top global = merge dos tops locais (min-heap de K cabeças)." },
    ], complexity: 'O(log n) por operação com ZSET ou árvore de contagens.', followups: ['Janela temporal (top da semana)? (um ZSET por semana)', 'Rank aproximado para milhões de utilizadores? (buckets por faixa de pontuação)'] },
    { t: 'interview', level: 'Médio', title: 'Design de autocompletar', statement: "Sugere os 5 termos mais pesquisados para um prefixo, com latência < 50 ms.", steps: [
      { title: 'Estrutura', text: "Trie por caracteres; em cada nó, os top-5 termos do subárvore pré-calculados." },
      { title: 'Consulta', text: "Descer pelo prefixo e devolver a lista guardada: O(p), sem percorrer a subárvore." },
      { title: 'Actualização', text: "Reconstrução periódica a partir de contagens agregadas (batch), com Count-Min/Misra-Gries se o volume é enorme; trocar a trie nova atomicamente." },
      { title: 'Latência', text: "Cache nos prefixos curtos (1 a 3 caracteres): são a maioria do tráfego." },
      { title: 'Escala', text: "Partição por prefixo; réplicas de leitura." },
    ], complexity: 'O(p) por consulta; memória proporcional ao nº de nós × K.', followups: ['Correcção ortográfica? (distância de edição sobre candidatos)', 'Personalização? (misturar top global com histórico do utilizador)'] },
    { t: 'interview', level: 'Difícil', title: 'Design de feed de actividade', statement: "Desenha o feed do Pede Aqui: cada utilizador vê, por ordem cronológica inversa, as novidades dos restaurantes que segue. Alguns restaurantes têm milhões de seguidores.", steps: [
      { title: 'Requisitos', text: "Leitura muito mais frequente do que escrita; latência de leitura baixa; aceitável que uma novidade demore alguns segundos a aparecer (consistência eventual). Paginação infinita." },
      { title: 'Duas estratégias puras', text: "Fan-out na escrita: ao publicar, inserir o id na caixa de cada seguidor; ler é devolver a caixa. Fan-out na leitura: guardar só as publicações por restaurante; ler é juntar as dos restaurantes seguidos. A primeira é cara para quem tem muitos seguidores; a segunda, para quem segue muitos." },
      { title: 'Híbrido', text: "Restaurantes abaixo de um limiar de seguidores: fan-out na escrita, assíncrono, por uma fila. Acima do limiar: não se empurra; na leitura, vão-se buscar as publicações recentes desses poucos restaurantes e fundem-se com a caixa." },
      { title: 'A fusão', text: "São k listas já ordenadas por tempo. Min-heap (ou max-heap, para ordem inversa) com a cabeça de cada lista; retirar N itens custa O(N log k).", ref: 'HeapProblems.mergeK' },
      { title: 'Armazenamento', text: "Caixa por utilizador: lista ou sorted set de ids no Redis, cortada a um tamanho máximo. Publicações: base de dados como fonte de verdade, cache por id. A caixa é reconstruível; utilizadores inactivos podem não ter caixa e reconstruí-la no primeiro acesso." },
      { title: 'Paginação', text: "Cursor `(instante, id)` do último item entregue. O id desempata publicações no mesmo instante e torna a ordem total." },
      { title: 'O que parte', text: "Uma publicação de um restaurante no limiar gera um pico de escritas (alisar com a fila e limitar a taxa); deixar de seguir exige filtrar na leitura ou limpar a caixa de forma assíncrona; apagar uma publicação resolve-se na leitura, ao não encontrar o id." },
    ], complexity: 'Leitura: O(N log k) para N itens de k fontes. Escrita: O(seguidores) abaixo do limiar, O(1) acima.', followups: ['E um feed ordenado por relevância em vez de tempo? (gerar candidatos como acima e reordenar um conjunto limitado)', 'Como evitar mostrar o mesmo item duas vezes entre páginas? (cursor estável e conjunto de ids vistos por sessão)'] },
    { t: 'quiz', questions: [
      { q: "Porque remover a entrada antiga antes de inserir no TreeSet?", options: ["Estilo", "Senão o utilizador fica duplicado com duas pontuações", "Desempenho", "Obrigatório pelo Java"], answer: 1, why: "O TreeSet ordena por (score, nome); a entrada antiga tem outra chave e continuaria presente." },
      { q: "Qual a vantagem do Redis ZSET para rank?", options: ["Usa SQL", "Rank e top-K em O(log n) com skip list de larguras", "É persistente por defeito", "Ordena em O(1)"], answer: 1, why: "A skip list guarda larguras por ligação, permitindo calcular a posição sem varrer." },
      { q: "Porque a paginação por cursor é preferível a `LIMIT/OFFSET` num feed?", options: ["Usa menos memória no cliente", "Com inserções entre páginas, o offset salta ou repete itens e o seu custo cresce com a profundidade; o cursor dá páginas estáveis", "O offset não funciona em SQL", "O cursor ordena os resultados"], answer: 1, why: "O cursor ancora a página seguinte no último item visto, independentemente do que entrou entretanto." },
      { q: "No autocompletar, porque se troca a trie inteira em vez de a actualizar no sítio?", options: ["As tries não suportam inserção", "Uma estrutura imutável trocada atomicamente dá leituras sem locks e sem estados a meio", "Para poupar memória", "Porque o top-K não pode mudar"], answer: 1, why: "Os leitores vêem sempre uma versão completa; a nova é construída à parte e publicada com uma única escrita de referência." },
    ] },
    { t: 'sources', items: [
      { label: 'Redis Docs: ZRANGE (opção REV; substitui ZREVRANGE)', url: 'https://redis.io/docs/latest/commands/zrange/' },
      { label: 'CLRS, Cap. 17 Augmenting Data Structures (order-statistic tree)', url: 'https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/' },
      { label: 'Java SE API: java.util.concurrent.DelayQueue', url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/DelayQueue.html' },
      { label: 'Redis Docs: Sorted sets', url: 'https://redis.io/docs/latest/develop/data-types/sorted-sets/' },
      { label: 'Pugh (1990), Skip lists: a probabilistic alternative to balanced trees', url: 'https://dl.acm.org/doi/10.1145/78973.78977' },
      { label: 'Kleppmann, Designing Data-Intensive Applications (Cap. 1: caso do feed do Twitter)', url: 'https://dataintensive.net/' },
      { label: 'Elasticsearch: Completion suggester', url: 'https://www.elastic.co/guide/en/elasticsearch/reference/current/search-suggesters.html#completion-suggester' },
    ] },
  ],
}
