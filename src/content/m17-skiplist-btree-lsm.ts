import type { Module } from '../types'
export const m17: Module = {
  id: 'skiplist-btree-lsm', part: 'Parte 5 · Estruturas avançadas', title: 'Skip list, B-tree e LSM-tree: estruturas de armazenamento', icon: '💾', minutes: 60,
  summary: 'Como bases de dados e caches ordenam e persistem: listas de saltos, B+tree e LSM.',
  blocks: [
    { t: 'p', text: "Este módulo liga estruturas a sistemas reais. As três respondem à mesma pergunta: «como guardar chaves **ordenadas** com inserções e pesquisas eficientes?», mas optimizam custos diferentes: concorrência em memória (skip list), leituras em disco (B-tree) e escritas em disco (LSM)." },
    { t: 'h', text: 'Skip list: probabilidade em vez de rotações' },
    { t: 'p', text: "Lista ligada ordenada com «atalhos» em vários níveis. Cada nó novo recebe um nível aleatório (cada nível acima com probabilidade 1/2). A pesquisa começa no nível mais alto e desce quando o próximo nó passa da chave: O(log n) **esperado**. Sem rotações, a inserção altera poucos ponteiros locais, o que facilita implementações **lock-free**; por isso `ConcurrentSkipListMap` existe no JDK, e o sorted set do Redis usa uma skip list." },
    { t: 'src', ref: 'SkipList.core', title: 'Skip list: contains e insert' },
    { t: 'h', text: 'Skip list por dentro: porque é O(log n) esperado' },
    { t: 'p', text: "Com probabilidade `p = 1/2` de subir de nível, o nível 0 tem os `n` nós, o nível 1 cerca de `n/2`, o nível 2 cerca de `n/4`, e assim por diante: a altura esperada é ~log₂ n. Para contar os passos da pesquisa, percorre o caminho **de trás para a frente** (do nó encontrado até à cabeça): em cada nó, ou o caminho veio de cima (o nó tem mais um nível, probabilidade 1/2) ou veio da esquerda. Em média são 2 passos por nível, logo ~2·log₂ n comparações. O resultado depende só dos lançamentos de moeda, **não da ordem das chaves**: inserir chaves já ordenadas, que destrói uma BST simples, aqui não muda nada." },
    { t: 'list', items: [
      "**Memória**: o número esperado de ponteiros por nó é `1/(1−p)`: 2 com p = 1/2, ~1,33 com p = 1/4. O Redis usa p = 1/4: menos memória, um pouco mais de comparações por nível.",
      "**O vector `update[]`** do código acima guarda, em cada nível, o último nó antes da chave. São exactamente os ponteiros que a inserção (e a remoção) têm de religar; mais nada na lista muda.",
      "**Nível máximo**: fixa-se um tecto (`MAX_LEVEL`) dimensionado para o n esperado: com p = 1/2, 32 níveis chegam para ~2³² elementos.",
      "**Remoção**: a mesma descida com `update[]`, depois desligar o nó em cada nível em que aparece e baixar `level` se os níveis de topo ficarem vazios.",
    ] },
    { t: 'callout', tone: 'info', title: 'ConcurrentSkipListMap no JDK', text: "É lock-free: inserções e remoções usam CAS sobre ponteiros `next`, e a remoção é feita em dois tempos (marcar o nó, depois desligá-lo). Consequências práticas documentadas na API: os iteradores são **fracamente consistentes** (nunca lançam `ConcurrentModificationException`, mas podem não ver alterações concorrentes), `size()` **não é O(1)** (percorre os elementos) e chaves `null` são proibidas. Um `TreeMap` protegido por um lock global serializa todas as threads; a skip list concorrente não." },
    { t: 'callout', tone: 'trap', title: 'Esperado não é garantido', text: "O(log n) é uma média sobre os lançamentos aleatórios, não um limite de pior caso: uma sequência azarada de níveis dá uma pesquisa mais lenta (a probabilidade cai exponencialmente, por isso na prática não se observa). Se precisas de **garantia** determinística em memória, usa uma árvore vermelho-preta (`TreeMap`). E nunca derives o nível da própria chave: um adversário que controle as chaves controlaria a forma da lista." },
    { t: 'h', text: 'B-tree e B+tree: minimizar acessos a disco' },
    { t: 'p', text: "O custo dominante de uma pesquisa em disco é o número de **páginas lidas** (4–16 KB). Uma B-tree tem nós com centenas de filhos, por isso a altura é minúscula: com factor de ramificação 200, três níveis endereçam ~8 milhões de chaves, quatro mais de 1,6 mil milhões. Na **B+tree** só as folhas guardam os valores e estão ligadas em lista, tornando os varrimentos por intervalo sequenciais. É o índice por omissão do PostgreSQL (`nbtree`) e do InnoDB (MySQL)." },
    { t: 'h', text: 'B+tree por dentro: divisões, altura e índices agrupados' },
    { t: 'p', text: "Invariante: todos os nós (excepto a raiz) estão pelo menos **meio cheios**, e todas as folhas estão à mesma profundidade. A inserção desce até à folha certa; se a folha estiver cheia, **divide-se** em duas metades e a chave separadora sobe para o pai, que por sua vez pode encher e dividir-se. A árvore só cresce em altura quando a **raiz** se divide, e é por isso que as folhas ficam sempre niveladas, sem rotações. A remoção faz o inverso: pede emprestado a um irmão ou funde dois nós meio vazios." },
    { t: 'code', title: 'Quantos níveis para n chaves?', code: `// Altura de uma B+tree com factor de ramificação b (cada nível multiplica a capacidade por b)
static int height(long n, int b) {
    int h = 1;
    for (long cap = b; cap < n; cap *= b) h++;
    return h;
}
// height(8_000_000, 200) == 3      height(1_600_000_000L, 200) == 4
// Com os níveis de cima em cache (são poucas páginas), uma pesquisa custa 1 a 2 leituras de disco.` },
    { t: 'list', items: [
      "**Porquê B+ e não B**: sem valores nos nós internos cabem mais chaves por página (maior ramificação, menor altura), e as folhas ligadas permitem `WHERE data BETWEEN a AND b` com uma descida e um percurso sequencial.",
      "**Índice agrupado (InnoDB)**: as folhas do índice da chave primária contêm a própria linha. Um índice secundário guarda a chave primária, por isso uma pesquisa por índice secundário faz **duas** descidas (a menos que o índice cubra todas as colunas pedidas).",
      "**Heap + índices (PostgreSQL)**: as linhas vivem numa heap sem ordem; cada índice aponta para a posição física da linha (TID).",
      "**Custo de escrita**: alterar uma chave obriga a reescrever a página inteira, mais o registo no write-ahead log para sobreviver a falhas a meio de uma divisão.",
    ] },
    { t: 'callout', tone: 'trap', title: 'UUID aleatório como chave primária', text: "Chaves sequenciais (`BIGSERIAL`, UUID v7 ordenado por tempo) inserem sempre na página mais à direita, que fica em cache e enche de forma compacta. Chaves aleatórias (UUID v4) espalham as inserções por **todas** as folhas: mais divisões de página, páginas meio vazias e mais leituras de disco quando o índice deixa de caber em memória. Num índice agrupado como o do InnoDB o efeito é pior, porque a linha inteira acompanha a chave." },
    { t: 'h', text: 'LSM-tree: escritas sequenciais' },
    { t: 'p', text: "Em vez de actualizar páginas no sítio (escritas aleatórias), uma LSM-tree (O’Neil et al., 1996) acumula escritas numa **memtable** ordenada em memória (frequentemente uma skip list) mais um *write-ahead log* para durabilidade. Quando enche, escreve-a sequencialmente como ficheiro imutável ordenado (**SSTable**). Leituras consultam a memtable e depois as SSTables, das mais recentes às mais antigas (com **Bloom filters** para saltar ficheiros). Em segundo plano, a **compactação** funde SSTables (fusão de k listas ordenadas, módulo 8) e descarta versões antigas e *tombstones*." },
    { t: 'h', text: 'LSM por dentro: caminho de escrita, compactação e amplificações' },
    { t: 'list', items: [
      "**Caminho de escrita**: (1) acrescentar ao write-ahead log (sequencial); (2) inserir na memtable. Não há leitura de disco nem página a reescrever. Se o processo cair, a memtable reconstrói-se a partir do log. A política de `fsync` (a cada escrita, em grupo, ou periódica) troca durabilidade por débito.",
      "**Amplificação de escrita**: bytes escritos em disco por byte recebido. Cada compactação reescreve dados que já estavam gravados.",
      "**Amplificação de leitura**: ficheiros ou blocos consultados por leitura.",
      "**Amplificação de espaço**: espaço em disco a dividir pelos dados vivos; versões antigas e tombstones ocupam espaço até serem compactados.",
    ] },
    { t: 'p', text: "As duas estratégias clássicas de compactação escolhem pontos diferentes neste triângulo. **Size-tiered**: quando há várias SSTables de tamanho parecido, fundem-se numa maior. Pouca reescrita, mas muitos ficheiros com intervalos de chaves sobrepostos (leituras mais caras) e picos de espaço durante a fusão. **Leveled**: os ficheiros organizam-se em níveis, cada um cerca de 10× maior que o anterior (o multiplicador por omissão do RocksDB), e dentro de cada nível a partir do L1 os ficheiros têm intervalos de chaves **disjuntos**. Uma leitura consulta no máximo um ficheiro por nível (mais os do L0, que se sobrepõem), à custa de reescrever os mesmos dados várias vezes ao longo dos níveis." },
    { t: 'callout', tone: 'trap', title: 'Apagar é escrever', text: "Um `DELETE` numa LSM grava um **tombstone**; o espaço só é recuperado quando a compactação junta o tombstone com as versões que ele oculta. Padrões do tipo fila (inserir, ler, apagar, repetir) acumulam tombstones que cada leitura por intervalo tem de saltar. Em sistemas replicados o tombstone tem ainda de viver tempo suficiente para chegar a todas as réplicas (na Cassandra, `gc_grace_seconds`, 10 dias por omissão); caso contrário um dado apagado pode «ressuscitar». Para dados com prazo, prefere TTL e partições por tempo que se eliminam inteiras." },
    { t: 'complexity', title: 'Trade-offs', rows: [
      { op: 'B+tree', avg: 'leitura O(log_B n) I/Os', worst: 'escrita: página in-place', note: 'boas leituras e intervalos; amplificação de escrita por páginas parciais' },
      { op: 'LSM-tree', avg: 'escrita O(1) amortizado', worst: 'leitura: várias SSTables', note: 'óptima para escritas; precisa de Bloom + compactação' },
      { op: 'Skip list (memória)', avg: 'O(log n) esperado', worst: 'O(n)', note: 'simples; concorrente' },
      { op: 'Árvore vermelho-preta (memória)', avg: 'O(log n)', worst: 'O(log n)', note: 'garantido; `TreeMap`' },
    ] },
    { t: 'callout', tone: 'real', title: 'Quem usa o quê', text: "PostgreSQL, MySQL/InnoDB, SQLite: B+tree. Cassandra, RocksDB, LevelDB, HBase, ScyllaDB: LSM-tree. Redis sorted sets: skip list + hash table. Lucene: segmentos imutáveis fundidos em segundo plano (princípio LSM) com dicionário FST. Kafka: log só de acrescentar + índice esparso." },
    { t: 'callout', tone: 'trap', title: 'Escolha por padrão de acesso', text: "Muitas escritas e leituras por chave (telemetria, eventos, séries temporais): LSM. Muitas leituras por intervalo e actualizações pontuais com transacções fortes: B+tree. Medir amplificação de escrita, de leitura e de espaço faz parte da decisão; não há vencedor universal." },
    { t: 'h', text: 'Quando não usar cada uma' },
    { t: 'list', items: [
      "**Skip list**: dados em disco (cada ponteiro seria uma leitura aleatória) e ciclos apertados sobre dados em memória de uma só thread, onde um array ordenado com pesquisa binária (módulo 6) ou um `TreeMap` têm melhor localidade ou garantias.",
      "**B+tree**: cargas dominadas por inserções a alto débito com chaves dispersas; as escritas aleatórias e as divisões de página tornam-se o gargalo.",
      "**LSM**: cargas dominadas por leituras de chaves inexistentes sem Bloom filter, varrimentos longos sobre dados muito actualizados, e latência previsível quando a compactação compete por disco com o tráfego (picos de latência durante compactações são o problema operacional clássico).",
      "**Nenhuma das três**: se só precisas de chave → valor sem ordem, uma tabela de hash (módulo 5) é mais simples e mais rápida. A ordem custa; paga-a só se fizeres consultas por intervalo, prefixo ou «o seguinte a».",
    ] },
    { t: 'usecase', title: 'Registo de localizações dos estafetas', context: 'Cada estafeta envia a posição a cada 5 segundos: 3 000 estafetas ≈ 600 escritas/s, com consulta pontual «última posição» e histórico por intervalo de tempo.', problem: 'Um índice B+tree com actualizações constantes gera muita escrita aleatória e fragmentação.', solution: 'Última posição: Redis (hash + TTL) em memória. Histórico: armazenamento LSM (Cassandra/Scylla, ou PostgreSQL com partições por tempo e inserções só de acrescentar), com chave `(estafeta, janela_de_tempo)` para varrimentos eficientes.', rejected: ['Uma linha por estafeta com UPDATE constante em PostgreSQL: muitos *dead tuples* e vacuum agressivo.', 'Ficheiros de log sem índice: óptimos para escrever, sem consulta por estafeta.'] },
    { t: 'interview', level: 'Difícil', title: 'Como é que o RocksDB/Cassandra lê uma chave?', statement: 'Numa LSM-tree com memtable e 20 SSTables, descreve como uma leitura encontra o valor mais recente e porque isso pode ser caro. Que otimizações existem?', steps: [
      { title: 'Ordem de procura', text: "1) memtable activa e memtables imutáveis por descarregar; 2) SSTables do nível mais recente para o mais antigo. O primeiro acerto vence, porque as versões mais novas ocultam as antigas." },
      { title: 'Porque pode ser cara', text: "No pior caso a chave não existe e é preciso consultar **todas** as SSTables potenciais (amplificação de leitura)." },
      { title: 'Otimização 1: Bloom filter por SSTable', text: "Uma consulta à Bloom diz «definitivamente ausente» na maioria dos ficheiros sem tocar no disco. Com p = 1%, ~1% de leituras desnecessárias por ficheiro." },
      { title: 'Otimização 2: índice e intervalo', text: "Cada SSTable tem um índice esparso (um bloco por poucos KB) e metadados de min/max chave para ignorar ficheiros fora do intervalo." },
      { title: 'Otimização 3: compactação', text: "Em segundo plano, funde SSTables para reduzir o número de ficheiros por consulta (fusão de k listas ordenadas) e remove tombstones. Estratégias: *size-tiered* (menos escrita, mais leitura) contra leveled (mais escrita, melhores leituras)." },
      { title: 'Tombstones', text: "Apagar não remove: grava um marcador que oculta versões antigas até a compactação os eliminar. Muitos tombstones tornam leituras lentas." },
    ], complexity: 'Escrita O(1) amortizado; leitura O(nº de SSTables) sem otimização; com Bloom e compactação aproxima-se de O(1) a O(log).', followups: ['Compara com B+tree para uma carga 90% leituras.', 'Que garantia dá o write-ahead log?'] },
    { t: 'interview', level: 'Difícil', title: 'Desenhar uma skip list', statement: 'Implementa uma estrutura com `contains`, `insert` e `erase` sobre inteiros, em O(log n) esperado, sem usar as colecções ordenadas do JDK. Justifica a escolha face a uma árvore equilibrada.', steps: [
      { title: 'Porque não as alternativas óbvias', text: "Array ordenado: pesquisa O(log n), mas inserir desloca O(n) elementos. Lista ligada ordenada: inserir é O(1) depois de encontrar o sítio, mas encontrar é O(n). Árvore AVL ou vermelho-preta: O(log n) garantido, mas as rotações são longas de escrever sem erros em 30 minutos." },
      { title: 'Ideia', text: "Manter a lista ligada e acrescentar «vias rápidas»: cada nó aparece no nível 0 e, com probabilidade 1/2, em cada nível acima. A pesquisa começa no topo, avança enquanto o próximo for menor que a chave e desce quando não for." },
      { title: 'O invariante que simplifica tudo', text: "Depois da descida, `update[i]` é o último nó **antes** da chave no nível `i`. A inserção e a remoção só mexem em `update[i].next[i]`. Um nó sentinela `head` com todos os níveis elimina os casos especiais de início de lista." },
      { title: 'Código', text: '`contains` e `insert`; repara como a descida é a mesma nas duas.', ref: 'SkipList.core' },
      { title: 'Remoção', text: "Mesma descida; se `update[0].next[0]` for a chave, para cada nível `i` em que `update[i].next[i]` é esse nó, fazer `update[i].next[i] = no.next[i]`. No fim, baixar `level` enquanto `head.next[level-1]` for `null`." },
      { title: 'Justificar', text: "O(log n) esperado em tempo, O(n) esperado em espaço (2 ponteiros por nó em média). Sem rebalanceamento global: as alterações são locais, e é isso que permite a versão lock-free do JDK." },
    ], complexity: 'contains/insert/erase O(log n) esperado, O(n) no pior caso (improvável); espaço O(n) esperado.', followups: ['Como suportar «o k-ésimo elemento»? (guardar em cada ponteiro o número de nós que salta, como o Redis faz para `ZRANK`)', 'Como permitir duplicados? (contador por nó, ou comparar por (chave, id))'] },
    { t: 'quiz', questions: [
      { q: 'Porque o Redis implementa sorted sets com skip list e não com árvore equilibrada?', options: ['Skip lists são sempre mais rápidas', 'Implementação mais simples e suporte natural para consultas por intervalo e posição', 'Ocupam menos memória', 'Não precisam de aleatoriedade'], answer: 1, why: 'É mais simples de implementar e depurar, suporta bem consultas por intervalo e o O(log n) esperado chega.' },
      { q: 'Qual a vantagem principal da LSM-tree sobre a B+tree?', options: ['Leituras mais rápidas', 'Escritas sequenciais e muito rápidas', 'Menos espaço sempre', 'Sem compactação'], answer: 1, why: 'Escritas só acrescentam; o custo desloca-se para a compactação e, em parte, para as leituras.' },
      { q: 'Quando é que uma B+tree aumenta de altura?', options: ['Sempre que uma folha se divide', 'Só quando a raiz se divide', 'Quando se insere uma chave maior que todas', 'Quando se apaga uma chave'], answer: 1, why: 'As divisões propagam-se de baixo para cima; a altura só muda na raiz, e por isso todas as folhas ficam à mesma profundidade.' },
      { q: 'Na compactação leveled, porque é que uma leitura consulta no máximo um ficheiro por nível (a partir do L1)?', options: ['Porque cada nível tem só um ficheiro', 'Porque dentro de cada nível os ficheiros cobrem intervalos de chaves disjuntos', 'Porque o Bloom filter nunca falha', 'Porque a memtable guarda um índice de todos os níveis'], answer: 1, why: 'Com intervalos disjuntos, só um ficheiro do nível pode conter a chave; o preço é reescrever mais dados nas compactações.' },
    ] },
    { t: 'sources', items: [
      { label: 'Pugh (1990), Skip Lists: A Probabilistic Alternative to Balanced Trees', url: 'https://dl.acm.org/doi/10.1145/78973.78977' },
      { label: 'Bayer & McCreight (1972), Organization and Maintenance of Large Ordered Indexes', url: 'https://link.springer.com/article/10.1007/BF00288683' },
      { label: 'O’Neil et al. (1996), The Log-Structured Merge-Tree', url: 'https://link.springer.com/article/10.1007/s002360050048' },
      { label: 'RocksDB Wiki: Overview e compactação', url: 'https://github.com/facebook/rocksdb/wiki' },
      { label: 'Kleppmann, Designing Data-Intensive Applications, Cap. 3', url: 'https://dataintensive.net/' },
      { label: 'PostgreSQL: B-Tree indexes', url: 'https://www.postgresql.org/docs/current/btree.html' },
      { label: 'Java SE 25: ConcurrentSkipListMap', url: 'https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/ConcurrentSkipListMap.html' },
      { label: 'MySQL: Clustered and Secondary Indexes (InnoDB)', url: 'https://dev.mysql.com/doc/refman/8.4/en/innodb-index-types.html' },
      { label: 'RocksDB Wiki: Leveled Compaction', url: 'https://github.com/facebook/rocksdb/wiki/Leveled-Compaction' },
    ] },
  ],
}
