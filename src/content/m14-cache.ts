import type { Module } from '../types'
export const m14: Module = {
  id: 'cache', part: 'Parte 5 · Estruturas avançadas', title: 'Caches: LRU, LFU e políticas de despejo', icon: '🗃️', minutes: 55,
  summary: 'HashMap + lista dupla em O(1), LinkedHashMap, LFU, TinyLFU (Caffeine) e armadilhas de concorrência.',
  blocks: [
    { t: 'p', text: "Uma cache guarda resultados caros de recalcular numa memória pequena e rápida. Quando enche, é preciso escolher o que **despejar**. **LRU** (Least Recently Used) despeja o menos recentemente usado, assumindo localidade temporal. **LFU** (Least Frequently Used) despeja o menos frequente, bom para populares estáveis mas lento a adaptar-se." },
    { t: 'viz', title: 'LRU com capacidade 3', variants: [{ label: 'LRU', kind: 'lru' }] },
    { t: 'p', text: "Para `get` e `put` em O(1) combinam-se duas estruturas: um **HashMap** para localizar o nó pela chave e uma **lista duplamente ligada** para manter a ordem de uso. Mover para a frente e remover da cauda são O(1) porque se tem o nó. É a razão pela qual o nó guarda a chave: ao despejar a cauda é preciso removê-la do mapa." },
    { t: 'src', ref: 'LruCache.core', title: 'LRU com HashMap + lista dupla com sentinelas' },
    { t: 'h', text: 'A versão curta: LinkedHashMap' },
    { t: 'src', ref: 'LruLinkedHashMap.all', title: 'LRU em 6 linhas' },
    { t: 'callout', tone: 'trap', title: 'Concorrência', text: "`LinkedHashMap` com accessOrder **muda a estrutura em `get`**: duas threads a ler simultaneamente corrompem a lista. Sincroniza (`Collections.synchronizedMap`, ou lock) ou usa uma biblioteca de cache. Um lock global é o gargalo clássico; é por isso que a Caffeine usa buffers de leitura/escrita assíncronos." },
    { t: 'h', text: 'Para além de LRU' },
    { t: 'list', items: [
      "**LFU** O(1): HashMap de chave→nó, mais um HashMap de frequência→lista dupla e um `minFreq`. Despeja da lista da menor frequência.",
      "**TinyLFU / W-TinyLFU** (Caffeine, a cache de referência em Java): usa um **Count-Min Sketch** para estimar frequências com pouca memória, e só admite uma entrada nova se for provavelmente mais popular do que a que despejaria.",
      "**CLOCK / Segundo-chance**: aproximação de LRU com um bit de referência por entrada; usada em kernels porque evita mexer na lista em cada acesso.",
      "**TTL**: validade por tempo, independente da política; essencial quando os dados mudam na origem.",
    ] },
    { t: 'complexity', rows: [
      { op: 'LRU (HashMap + lista dupla)', avg: 'get/put O(1)', worst: 'O(1)', note: 'espaço O(capacidade)' },
      { op: 'LFU clássico', avg: 'get/put O(1)', worst: 'O(1)', note: 'com listas por frequência' },
      { op: 'Caffeine (W-TinyLFU)', avg: 'O(1) amortizado', worst: '—', note: 'taxa de acertos superior a LRU em várias cargas reais' },
    ] },
    { t: 'h', text: 'O LinkedHashMap por dentro' },
    { t: 'p', text: "`LinkedHashMap` estende `HashMap`: cada entrada tem, além dos campos normais, duas referências (`before`, `after`) que a ligam a uma lista dupla que atravessa todas as entradas. É exactamente a estrutura do `LruCache` deste módulo, já feita. Por omissão a lista está em **ordem de inserção**; o construtor de três argumentos com `accessOrder = true` muda para **ordem de acesso**: cada acesso move a entrada para o fim da lista, e a mais antiga fica na cabeça." },
    { t: 'list', items: [
      "Em modo de acesso, contam como acesso `get`, `getOrDefault`, `put`, `putIfAbsent`, `compute`, `computeIfAbsent`, `computeIfPresent` e `merge`. **Iterar** sobre as vistas (`keySet`, `entrySet`, `values`) não altera a ordem.",
      "`removeEldestEntry(eldest)` é chamado **depois** de cada inserção; se devolver `true`, a entrada mais antiga é removida. É um método `protected` pensado para ser redefinido numa subclasse.",
      "Desde o Java 21, `LinkedHashMap` implementa `SequencedMap`: `firstEntry()`, `lastEntry()`, `pollFirstEntry()` e `reversed()` dão acesso directo às duas pontas.",
      "Custo de memória: as duas referências extra por entrada, sobre o custo já alto de uma entrada de `HashMap`.",
    ] },
    { t: 'h', text: 'LFU em O(1): a estrutura completa' },
    { t: 'p', text: "LFU com um heap por frequência custaria O(log n) por acesso. A versão O(1) usa três mapas: valores, frequência por chave, e **um conjunto ordenado por inserção para cada frequência**. Um acesso tira a chave do conjunto da frequência `f` e põe-na no de `f + 1`. O despejo retira o elemento mais antigo do conjunto da menor frequência (`minFreq`), o que desempata por recência. O truque que evita procurar o novo mínimo: `minFreq` só pode **subir de 1** (quando o conjunto mínimo esvazia num acesso) ou **voltar a 1** (quando entra uma chave nova)." },
    { t: 'code', title: 'LFU com LinkedHashSet por frequência (Java 21+)', code: `class LfuCache<K, V> {
    private final int capacity;
    private int minFreq;
    private final Map<K, V> values = new HashMap<>();
    private final Map<K, Integer> freq = new HashMap<>();
    private final Map<Integer, LinkedHashSet<K>> byFreq = new HashMap<>();

    LfuCache(int capacity) { this.capacity = capacity; }

    V get(K key) {
        if (!values.containsKey(key)) return null;
        touch(key);
        return values.get(key);
    }

    void put(K key, V value) {
        if (capacity == 0) return;
        if (values.containsKey(key)) { values.put(key, value); touch(key); return; }
        if (values.size() == capacity) {                    // despejo: menor frequência, mais antigo
            K victim = byFreq.get(minFreq).removeFirst();   // SequencedCollection (Java 21)
            values.remove(victim);
            freq.remove(victim);
        }
        values.put(key, value);
        freq.put(key, 1);
        byFreq.computeIfAbsent(1, f -> new LinkedHashSet<>()).add(key);
        minFreq = 1;
    }

    private void touch(K key) {
        int f = freq.merge(key, 1, Integer::sum) - 1;       // frequência antes do acesso
        var set = byFreq.get(f);
        set.remove(key);
        if (set.isEmpty() && f == minFreq) minFreq++;
        byFreq.computeIfAbsent(f + 1, x -> new LinkedHashSet<>()).add(key);
    }
}` },
    { t: 'callout', tone: 'trap', title: 'O defeito do LFU puro', text: "As contagens nunca esquecem: uma entrada muito pedida ontem fica presa na cache hoje, e uma entrada nova (frequência 1) é sempre a primeira candidata a sair, mesmo que esteja a tornar-se popular. As políticas modernas corrigem isto com **envelhecimento**: o TinyLFU divide periodicamente todos os contadores por 2, e o W-TinyLFU reserva uma pequena janela LRU onde as entradas novas têm tempo de provar o seu valor." },
    { t: 'h', text: 'Padrões de utilização' },
    { t: 'list', items: [
      "**Cache-aside**: a aplicação lê da cache; se falhar, lê da origem e escreve na cache. É o padrão por omissão: simples, e a cache pode cair sem parar o serviço.",
      "**Read-through**: a própria cache sabe carregar da origem (um `loader`). Centraliza a lógica e permite deduplicar carregamentos concorrentes.",
      "**Write-through**: cada escrita vai para a cache e para a origem em conjunto. Leituras sempre frescas; escritas mais lentas.",
      "**Write-behind**: a escrita fica na cache e é enviada para a origem mais tarde, em lote. Rápido, mas uma falha entre os dois momentos perde dados: só para dados que se podem perder.",
      "**Na escrita, apagar em vez de actualizar**: com duas escritas concorrentes, «actualizar a cache» pode deixá-la com o valor mais antigo. Apagar a entrada e deixar a próxima leitura repor é mais robusto; o TTL fica como rede de segurança.",
    ] },
    { t: 'h', text: 'Cache stampede: quando todos falham ao mesmo tempo' },
    { t: 'p', text: "Uma entrada popular expira; nos milissegundos seguintes, centenas de pedidos falham na cache e vão **todos** à base de dados recalcular a mesma coisa. É o modo de falha mais comum de uma cache em produção, e acontece precisamente à hora de ponta. A correcção é garantir **um só carregamento por chave**, com os restantes pedidos à espera do resultado." },
    { t: 'code', title: 'Um carregamento por chave', code: `// ConcurrentHashMap: a função corre no máximo uma vez por chave ausente;
// as outras threads que pedem a mesma chave esperam pelo resultado
Menu menu = cache.computeIfAbsent(restauranteId, id -> repositorio.carregarMenu(id));

// Caffeine: o mesmo, com limite de tamanho e validade
Cache<Long, Menu> menus = Caffeine.newBuilder()
        .maximumSize(10_000)
        .expireAfterWrite(Duration.ofSeconds(60))
        .build();
Menu m = menus.get(restauranteId, id -> repositorio.carregarMenu(id));` },
    { t: 'list', items: [
      "**Atenção ao `computeIfAbsent` do `ConcurrentHashMap`**: a documentação pede que a função seja curta e simples e que não actualize outras entradas do mesmo mapa; enquanto corre, pode bloquear outras actualizações. Um `ConcurrentHashMap` também **não despeja nada**: sem limite, é uma fuga de memória. Para carregamentos lentos, usa uma biblioteca de cache.",
      "**Jitter no TTL**: se mil entradas forem escritas no mesmo segundo com o mesmo TTL, expiram no mesmo segundo. Somar uma variação aleatória ao TTL espalha as expirações.",
      "**Refrescar antes de expirar**: servir o valor antigo enquanto se recarrega em segundo plano (`refreshAfterWrite` na Caffeine). Ninguém espera pelo carregamento.",
      "**Cache negativa**: guardar também «não existe» por um tempo curto, para que pedidos repetidos por chaves inexistentes não atravessem sempre até à base de dados.",
    ] },
    { t: 'h', text: 'Medir e dimensionar' },
    { t: 'p', text: "A métrica central é a **taxa de acertos** `h`. A latência média é `h · t_cache + (1 − h) · t_origem`: como `t_origem` costuma ser ordens de grandeza maior, o que importa é a taxa de **falhas**. Passar de 98% para 99% de acertos reduz para metade as idas à origem; passar de 50% para 51% quase não se nota. Por isso se compara políticas pela taxa de falhas com uma carga real, e não por intuição." },
    { t: 'list', items: [
      "Liga as estatísticas (`recordStats()` na Caffeine) e observa acertos, falhas, despejos e tempo de carregamento antes de mexer em tamanhos.",
      "Se as entradas têm tamanhos muito diferentes (um menu de 2 KB e outro de 200 KB), limita por **peso** (`maximumWeight` com um `weigher`), não por número de entradas.",
      "Uma cache local consome heap: entradas de longa duração vão para a geração antiga e contam para o trabalho do GC. O tamanho máximo é uma decisão de memória, não só de taxa de acertos.",
      "Cache local por instância significa que instâncias diferentes podem ter valores diferentes durante o TTL. Decide explicitamente quanta desactualização o negócio aceita (um menu, um minuto; um saldo, nenhuma).",
    ] },
    { t: 'usecase', title: 'Cache de menus e preços', context: 'Cada abertura da app pede o menu de um restaurante (JSON de ~20 KB). 5% dos restaurantes concentram 70% dos pedidos.', problem: 'Ir à base de dados em cada pedido satura o PostgreSQL à hora de almoço.', solution: 'Cache local por instância com Caffeine (`maximumSize`, `expireAfterWrite(60s)`) à frente de Redis partilhado. Invalidar por evento quando o restaurante edita o menu. A distribuição enviesada (populares) favorece LFU/TinyLFU face a LRU puro.', rejected: ['Cache sem limite: cresce até esgotar o heap (OutOfMemoryError).', 'Só Redis: cada acerto custa um round-trip de rede; a cache local poupa milhares deles por segundo.'] },
    { t: 'interview', level: 'Médio', title: 'Desenhar uma cache LRU', statement: 'Implementa `LRUCache(capacity)` com `get(key)` e `put(key, value)`, ambos em O(1) médio.', steps: [
      { title: 'Requisitos', text: "`get` devolve -1/null se ausente e marca como mais recente. `put` insere ou actualiza, e despeja o menos recente se exceder a capacidade." },
      { title: 'Porque nenhuma estrutura simples basta', text: "HashMap sozinho: O(1) mas sem ordem. Lista/array por ordem de uso: encontrar um elemento é O(n). Preciso das duas coisas." },
      { title: 'A combinação', text: "HashMap<K, Nó> + lista dupla: o mapa dá acesso ao nó em O(1), e como a lista é dupla, remover um nó do meio é O(1) sem percorrer." },
      { title: 'Sentinelas', text: "Cabeça e cauda fictícias eliminam os casos «lista vazia» e «nó nas pontas»." },
      { title: 'Código', text: 'Duas funções auxiliares: desligar e colocar à frente.', ref: 'LruCache.core' },
      { title: 'Mencionar na entrevista', text: "A versão `LinkedHashMap` (6 linhas) existe, mas implementar a estrutura mostra que entendes o mecanismo. Falar de thread-safety e de TTL fecha bem a resposta." },
    ], complexity: 'get/put O(1), espaço O(capacidade).', followups: ['Como torná-la thread-safe sem um lock global? (striping, ou buffers como a Caffeine)', 'E LFU em O(1)? (mapa de frequência para lista + minFreq)'] },
    { t: 'interview', level: 'Difícil', title: 'Desenhar uma cache LFU com get e put em O(1)', statement: 'Implementa `LFUCache(capacity)` com `get(key)` e `put(key, value)` em O(1). Quando cheia, despeja a chave **menos frequentemente** usada; em caso de empate, a menos recentemente usada.', steps: [
      { title: 'O que muda face à LRU', text: "A ordem de despejo já não é uma única lista: depende de um contador por chave e, dentro do mesmo contador, da recência. Uma lista ordenada por frequência obrigaria a reposicionar em O(n); um heap, em O(log n)." },
      { title: 'Observação chave', text: "A frequência de uma chave só muda de `f` para `f + 1`. Não preciso de ordenar: preciso de **baldes por frequência** e de mover a chave para o balde seguinte. Cada balde mantém a ordem de chegada, que resolve o desempate por recência." },
      { title: 'Saber o mínimo sem procurar', text: "Guardar `minFreq`. Num acesso, se o balde `minFreq` ficou vazio e era o da chave acedida, `minFreq++` (a chave acabou de ir para lá). Numa inserção nova, `minFreq = 1`. Nunca é preciso percorrer frequências." },
      { title: 'Estruturas', text: "`Map<K, V>` de valores, `Map<K, Integer>` de frequências, `Map<Integer, LinkedHashSet<K>>` de baldes. `LinkedHashSet` dá remoção por chave em O(1) e o mais antigo na cabeça. O código completo está na secção «LFU em O(1)» deste módulo." },
      { title: 'Casos limite', text: "Capacidade 0 (nada entra). `put` de chave existente conta como acesso e **não** despeja. Despejar **antes** de inserir a nova chave, senão a nova (frequência 1) seria a própria vítima." },
      { title: 'Fechar a resposta', text: "Mencionar o defeito do LFU puro (não envelhece) e que as caches reais usam frequência **aproximada** com decaimento (TinyLFU com Count-Min Sketch, módulo de heavy hitters)." },
    ], complexity: 'get/put O(1) médio; espaço O(capacidade), com três mapas.', followups: ['Como evitar que entradas antigas e outrora populares fiquem para sempre? (decaimento periódico dos contadores)', 'E com concorrência? (um lock por operação é o ponto de partida; leituras passam a ser escritas, como na LRU)'] },
    { t: 'quiz', questions: [
      { q: 'Porque o nó da lista guarda também a chave?', options: ['Para ordenar', 'Para remover a entrada do HashMap quando o nó é despejado da cauda', 'Para a serialização', 'Para o GC'], answer: 1, why: 'Ao despejar só se conhece o nó; é a chave que permite `index.remove(key)`.' },
      { q: 'Qual a vantagem do TinyLFU sobre LRU puro numa carga com varrimentos únicos?', options: ['Nenhuma', 'Evita que entradas únicas (não populares) expulsem as populares', 'Usa menos CPU', 'É determinístico'], answer: 1, why: 'A admissão compara frequências estimadas: um varrimento de chaves vistas uma só vez não deslocaria os populares.' },
      { q: 'Uma entrada muito popular expira e 500 pedidos simultâneos falham na cache. Qual a correcção mais directa?', options: ['Aumentar o TTL para infinito', 'Garantir um só carregamento por chave, com os outros pedidos à espera do resultado', 'Desligar a cache à hora de ponta', 'Trocar LRU por LFU'], answer: 1, why: 'É o cache stampede. `computeIfAbsent` ou o `get(key, loader)` de uma biblioteca de cache deduplicam o carregamento; a política de despejo é irrelevante aqui.' },
      { q: 'Num `LinkedHashMap` criado com `accessOrder = true`, qual destas operações **não** altera a ordem das entradas?', options: ['`get(k)`', '`put(k, v)` de uma chave existente', 'Iterar sobre `entrySet()`', '`getOrDefault(k, d)`'], answer: 2, why: 'Só as operações de acesso por chave movem a entrada para o fim; percorrer as vistas é uma leitura pura da lista.' },
    ] },
    { t: 'sources', items: [
      { label: 'Java SE 25: ConcurrentHashMap.computeIfAbsent', url: 'https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/ConcurrentHashMap.html' },
      { label: 'JEP 431: Sequenced Collections (Java 21)', url: 'https://openjdk.org/jeps/431' },
      { label: 'Caffeine wiki: Efficiency (W-TinyLFU, comparação de políticas)', url: 'https://github.com/ben-manes/caffeine/wiki/Efficiency' },
      { label: 'Java SE 25: LinkedHashMap.removeEldestEntry', url: 'https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/LinkedHashMap.html' },
      { label: 'Caffeine: cache de alto desempenho para Java', url: 'https://github.com/ben-manes/caffeine' },
      { label: 'Einziger, Friedman, Manes (2017), TinyLFU', url: 'https://arxiv.org/abs/1512.00727' },
      { label: 'Shah, Mitra, Matani (2010), An O(1) algorithm for implementing the LFU cache eviction scheme', url: 'http://dhruvbird.com/lfu.pdf' },
    ] },
  ],
}
