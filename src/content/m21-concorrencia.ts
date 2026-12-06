import type { Module } from '../types'
export const m21: Module = {
  id: 'concorrencia', part: 'Parte 6 · Paradigmas e entrevista', title: 'Estruturas de dados concorrentes em Java 25', icon: '🧵', minutes: 65,
  summary: 'ConcurrentHashMap, LongAdder, filas bloqueantes, CopyOnWrite, skip list concorrente e threads virtuais.',
  blocks: [
    { t: 'p', text: "As estruturas dos módulos anteriores **não são thread-safe**. Partilhá-las sem sincronização produz corrupção silenciosa (ex.: `HashMap` com ciclos no bucket em versões antigas, `ArrayList` com `size` incoerente). As alternativas são: (1) isolar por thread; (2) trancar; (3) usar estruturas concorrentes do `java.util.concurrent`." },
    { t: 'complexity', title: 'Escolha por padrão de acesso', head: ['Necessidade', 'Estrutura', 'Custo', 'Nota'], rows: [
      { op: 'Mapa com muitas leituras e escritas', avg: '`ConcurrentHashMap`', worst: 'O(1)', note: 'bloqueio fino por bucket + CAS; `computeIfAbsent`, `merge` atómicos' },
      { op: 'Contador com muita contenção', avg: '`LongAdder`', worst: '—', note: 'células por thread; `sum()` aproximado durante escritas' },
      { op: 'Mapa ordenado concorrente', avg: '`ConcurrentSkipListMap`', worst: 'O(log n)', note: 'skip list lock-free (módulo 17)' },
      { op: 'Muitas leituras, escritas raras', avg: '`CopyOnWriteArrayList`', worst: 'escrita O(n)', note: 'listas de listeners; iteração sem locks' },
      { op: 'Produtor-consumidor com travão', avg: '`ArrayBlockingQueue` / `LinkedBlockingQueue`', worst: '—', note: '`put` bloqueia quando cheia: contrapressão' },
      { op: 'Fila sem bloqueio', avg: '`ConcurrentLinkedQueue`', worst: '—', note: 'lock-free; sem limite: pode crescer sem controlo' },
    ] },
    { t: 'h', text: 'Primeiro o modelo: visibilidade, atomicidade e CAS' },
    { t: 'p', text: "Dois problemas distintos. **Visibilidade**: sem uma relação happens-before (criada por `volatile`, `synchronized`, locks, ou pelas classes de `java.util.concurrent`), o modelo de memória do Java não garante que uma thread veja a escrita de outra; um ciclo `while (!parar)` sobre um campo normal pode nunca terminar. **Atomicidade**: `contador++` são três passos (ler, somar, escrever) e duas threads podem intercalar-se, perdendo incrementos. `volatile` resolve o primeiro problema e **não** o segundo." },
    { t: 'p', text: "A base das estruturas sem locks é o **compare-and-set** (CAS): «se o valor ainda for o que li, substitui-o; senão diz-me que falhou». É uma operação atómica suportada directamente pelo processador. O padrão é sempre o mesmo ciclo: ler, calcular, tentar publicar, repetir se outra thread ganhou." },
    { t: 'code', title: 'Ciclo CAS com AtomicLong', code: `final AtomicLong total = new AtomicLong();

// Somar sem ultrapassar um máximo, sem lock
long addCapped(long delta, long max) {
    while (true) {
        long cur = total.get();
        long next = Math.min(max, cur + delta);
        if (total.compareAndSet(cur, next)) return next;   // falha se outra thread alterou entretanto
    }
}
// Forma idiomática equivalente: total.updateAndGet(c -> Math.min(max, c + delta));` },
    { t: 'callout', tone: 'info', title: 'Limites do CAS', text: "Sob contenção alta, muitas threads falham o CAS e repetem: trabalho desperdiçado e a linha de cache a saltar entre núcleos (é o problema que o `LongAdder` ataca). A função passada a `updateAndGet` pode ser executada várias vezes, por isso não pode ter efeitos laterais. E o CAS só compara o valor: se este passou de A para B e voltou a A, o CAS não nota (problema **ABA**), o que importa em estruturas ligadas lock-free; `AtomicStampedReference` junta um contador de versão para o evitar." },
    { t: 'h', text: 'ConcurrentHashMap por dentro (Java 8 em diante)' },
    { t: 'list', items: [
      "**Leituras sem lock**: `get` nunca bloqueia; lê a tabela e os nós através de campos `volatile`.",
      "**Escrita em bucket vazio**: um CAS coloca o primeiro nó, sem lock.",
      "**Escrita em bucket ocupado**: `synchronized` sobre o **primeiro nó desse bucket**. Duas escritas só se bloqueiam se caírem no mesmo bucket; não existe lock global. (No Java 7 havia 16 segmentos, cada um com o seu lock.)",
      "**Colisões**: como no `HashMap`, um bucket com muitas chaves passa de lista a árvore vermelho-preta (módulo de hash).",
      "**Redimensionamento cooperativo**: a tabela nova é preenchida bucket a bucket, e as threads que encontram um bucket já movido ajudam a transferir em vez de esperar.",
      "**Contagem**: `size()` soma contadores repartidos por células, ao estilo do `LongAdder`; é uma estimativa quando há escritas em curso. Para mapas enormes usa `mappingCount()`, que devolve `long`.",
      "**Sem `null`**: chaves e valores `null` são proibidos; num mapa concorrente, `get` devolver `null` tem de significar «ausente», sem ambiguidade.",
    ] },
    { t: 'callout', tone: 'trap', title: 'Iterar não é tirar uma fotografia', text: "Os iteradores das colecções concorrentes são **fracamente consistentes**: nunca lançam `ConcurrentModificationException`, percorrem cada elemento no máximo uma vez, e podem ou não reflectir alterações feitas depois de o iterador ser criado. `size()`, `isEmpty()` e `containsValue()` são úteis para monitorização, não para decisões de controlo: entre o teste e a acção o mapa já mudou." },
    { t: 'h', text: 'LongAdder por dentro' },
    { t: 'p', text: "Um `AtomicLong` é **uma** posição de memória que todas as threads disputam. O `LongAdder` começa com um campo `base` actualizado por CAS; quando o CAS falha por contenção, cria um array de **células** e cada thread passa a incrementar a célula que lhe calha (por um valor de dispersão próprio da thread). As células têm padding para não partilharem linha de cache (evita false sharing). `sum()` soma `base` e todas as células **sem as trancar**: se houver incrementos em curso, o resultado não corresponde a nenhum instante exacto. Serve para métricas e estatísticas; não serve para um saldo ou para gerar identificadores únicos (aí, `AtomicLong`)." },
    { t: 'h', text: 'Filas e CopyOnWrite: os custos escondidos' },
    { t: 'list', items: [
      "**`ArrayBlockingQueue`**: array circular, **um** lock para as duas pontas, capacidade obrigatória. Sem alocação por elemento.",
      "**`LinkedBlockingQueue`**: dois locks (um para `put`, outro para `take`), um nó alocado por elemento. O construtor sem argumentos tem capacidade `Integer.MAX_VALUE`: na prática **ilimitada**. É a fila de `Executors.newFixedThreadPool`, e é por isso que um pool fixo com consumidores lentos acaba em `OutOfMemoryError` em vez de abrandar os produtores.",
      "**`ConcurrentLinkedQueue`**: lock-free (algoritmo de Michael e Scott); `size()` percorre a fila inteira, O(n).",
      "**`CopyOnWriteArrayList`**: cada escrita copia o array inteiro; n inserções custam O(n²). O iterador percorre o array que existia quando foi criado e não suporta `remove`. Excelente para listas pequenas lidas constantemente (listeners), péssima como colecção genérica.",
      "**`Collections.synchronizedList/Map`**: um lock por colecção; correcto, simples, não escala, e a iteração exige `synchronized` manual sobre a colecção.",
    ] },
    { t: 'src', ref: 'ConcurrentCounter.count', title: 'Contagem concorrente com threads virtuais' },
    { t: 'callout', tone: 'trap', title: 'Composto não é atómico', text: "`if (!map.containsKey(k)) map.put(k, v)` não é atómico mesmo num `ConcurrentHashMap`: duas threads passam o `if`. Usa `putIfAbsent`, `computeIfAbsent`, `compute` ou `merge`, que executam a operação atomicamente. E o corpo de `computeIfAbsent` não deve alterar o mesmo mapa." },
    { t: 'callout', tone: 'info', title: 'Java 21+ (e 25)', text: "Threads virtuais (Project Loom, finais desde o Java 21) tornam barato ter milhares de threads bloqueantes: o estilo «uma thread por pedido» volta a ser viável. Isso não elimina a necessidade de estruturas thread-safe: continuam a existir dados partilhados. Sobre *pinning*: no Java 21 a 23, bloquear dentro de `synchronized` prendia a thread virtual à thread de plataforma, e a recomendação era usar `ReentrantLock`. Desde o Java 24 (JEP 491) isso deixou de acontecer, pelo que em Java 25 `synchronized` é seguro com threads virtuais; o *pinning* sobra em chamadas nativas." },
    { t: 'h', text: 'Threads virtuais: o que muda (e o que não muda)' },
    { t: 'list', items: [
      "**Não se faz pool de threads virtuais**: cria-se uma por tarefa (`Executors.newVirtualThreadPerTaskExecutor()`). O pool servia para racionar um recurso caro; a thread virtual é barata.",
      "**Limitar o recurso, não as threads**: se a base de dados aguenta 50 ligações, usa um `Semaphore(50)` à volta do acesso. Antes era o tamanho do pool que fazia de limite, sem ninguém dar por isso.",
      "**Pinning**: no Java 21 a 23, bloquear dentro de `synchronized` prendia a thread de plataforma por baixo. Desde o **Java 24 (JEP 491)** isso deixou de acontecer com `synchronized`; em Java 25 o pinning sobra sobretudo em chamadas nativas. O conselho «troca `synchronized` por `ReentrantLock`» só continua válido se ainda corres em 21 a 23.",
      "**`ThreadLocal` como cache** de objectos caros deixa de fazer sentido com milhões de threads de vida curta: cada uma criaria a sua cópia. Para passar contexto imutável, o Java 25 traz os Scoped Values como funcionalidade final (JEP 506).",
      "**O que não muda**: trabalho de CPU puro não fica mais rápido (os núcleos são os mesmos) e os dados partilhados continuam a precisar de estruturas thread-safe.",
    ] },
    { t: 'code', title: 'Uma thread virtual por pedido, com limite sobre o recurso escasso', code: `var limite = new Semaphore(50);                       // ex.: 50 ligações à base de dados
try (var exec = Executors.newVirtualThreadPerTaskExecutor()) {
    for (var pedido : pedidos)
        exec.submit(() -> {
            limite.acquire();                         // bloquear aqui é barato: a thread virtual estaciona
            try { return processar(pedido); }
            finally { limite.release(); }
        });
}   // close() espera que todas as tarefas terminem` },
    { t: 'callout', tone: 'real', title: 'Mundo real', text: "Caches (Caffeine usa ConcurrentHashMap + buffers de eventos), contadores de métricas (Micrometer usa LongAdder), filas de trabalhos com contrapressão (`ArrayBlockingQueue`), ordenação concorrente por tempo (`ConcurrentSkipListMap` como agenda), e partilha de configuração com `CopyOnWriteArrayList`/`volatile` + imutabilidade." },
    { t: 'usecase', title: 'Contadores de pedidos por zona em milhares de threads', context: 'Cada pedido incrementa o contador da sua zona; 20 000 incrementos por segundo em pico, em 8 núcleos.', problem: '`synchronized` global ou `AtomicLong` por zona com forte contenção cria fila nos locks e CAS repetidos.', solution: '`ConcurrentHashMap<Zona, LongAdder>` com `computeIfAbsent(...).increment()`; a leitura periódica faz `sum()`. A contenção divide-se por células internas do `LongAdder`.', rejected: ['`Collections.synchronizedMap`: um lock global serializa tudo.', '`AtomicLong` único: CAS falha muito sob contenção alta.'] },
    { t: 'interview', level: 'Difícil', title: 'Desenhar uma fila bloqueante limitada', statement: 'Implementa `BoundedBlockingQueue` com `put` (bloqueia se cheia) e `take` (bloqueia se vazia). Explica a correcção.', steps: [
      { title: 'Requisitos de correcção', text: "Sem perda nem duplicação de elementos; sem *deadlock*; `put` acorda quando houver espaço; `take` quando houver item." },
      { title: 'Estrutura', text: "Fila circular (módulo 4) protegida por um `ReentrantLock` e duas `Condition`: `notFull` e `notEmpty`." },
      { title: 'O ciclo de espera', text: "Esperar sempre dentro de `while`, nunca `if`: pode haver *spurious wakeups* e outra thread pode ter consumido o recurso entre o sinal e o acordar." },
      { title: 'Código', text: 'Núcleo do `put`/`take`, testado com 4 produtores e 1 consumidor.', ref: 'BoundedBlockingQueue.all' },
      { title: 'Na prática', text: "Em produção usa `ArrayBlockingQueue` (é exactamente isto, testado). Implementar demonstra que entendes locks, condições e o ciclo de espera." },
    ], complexity: 'put/take O(1); contenção num único lock (o `LinkedBlockingQueue` usa dois locks, um por ponta).', followups: ['Como adicionar `offer` com timeout? (`awaitNanos`)', 'Que diferença faz usar `signalAll`?'] },
    { t: 'interview', level: 'Médio', title: 'Cache que calcula cada chave uma só vez', statement: 'Vários pedidos simultâneos pedem o menu do mesmo restaurante, que demora 200 ms a carregar. Implementa `get(key)` thread-safe em que o carregamento de cada chave acontece **uma única vez**, sem bloquear pedidos de outras chaves.', steps: [
      { title: 'Versão errada', text: "`if (!cache.containsKey(k)) cache.put(k, load(k))`: verificar-e-agir não é atómico; dez threads carregam o mesmo menu dez vezes (cache stampede)." },
      { title: 'Versão simples', text: "`cache.computeIfAbsent(k, this::load)` garante uma só execução por chave. Custo: a função corre **com o bucket trancado**, por isso escritas de outras chaves que caiam no mesmo bucket esperam os 200 ms, e a função não pode tocar no mesmo mapa. Serve quando o carregamento é rápido." },
      { title: 'Guardar a promessa, não o valor', text: "Colocar no mapa um `CompletableFuture<V>` com `putIfAbsent` (instantâneo). Quem ganha a corrida calcula **fora** do mapa e completa o futuro; os outros esperam no mesmo futuro. É o padrão «Memoizer» do Java Concurrency in Practice.", code: `final ConcurrentHashMap<K, CompletableFuture<V>> cache = new ConcurrentHashMap<>();

V get(K key) {
    var novo = new CompletableFuture<V>();
    var f = cache.putIfAbsent(key, novo);
    if (f == null) {                              // ganhei a corrida: calculo eu, fora do mapa
        f = novo;
        try { novo.complete(loader.apply(key)); }
        catch (RuntimeException e) {
            cache.remove(key, novo);              // não deixar o erro em cache para sempre
            novo.completeExceptionally(e);
        }
    }
    return f.join();                              // os restantes esperam pelo mesmo resultado
}` },
      { title: 'Falhas', text: "Se o carregamento falhar, o futuro falhado ficaria em cache para sempre: remove-se a entrada (`remove(key, novo)` só remove se ainda for a mesma) para que o próximo pedido volte a tentar." },
      { title: 'O que falta para produção', text: "Limite de tamanho, expiração e métricas: é o que a Caffeine faz (módulo de cache), incluindo esta mesma garantia de carregamento único por chave. Em entrevista, implementar mostra que percebes a corrida; em produção, usa a biblioteca." },
    ], complexity: 'get O(1) esperado; cada chave é carregada uma vez por período de validade.', followups: ['Como adicionar expiração por tempo? (guardar o instante com o valor; ou Caffeine `expireAfterWrite`)', 'E se o carregamento for cancelado ou demorar demasiado? (`orTimeout` no futuro e remoção da entrada)'] },
    { t: 'quiz', questions: [
      { q: 'Porque `containsKey` seguido de `put` num `ConcurrentHashMap` é um erro?', options: ['É lento', 'Duas threads podem passar a verificação e ambas inserir (não é atómico)', 'Lança excepção', 'Perde a ordem'], answer: 1, why: 'Cada método é atómico, a sequência não. Usa `putIfAbsent`/`computeIfAbsent`/`merge`.' },
      { q: 'Qual a vantagem do `LongAdder` sobre `AtomicLong` em contagens muito concorridas?', options: ['É exacto a cada leitura', 'Reduz a contenção espalhando incrementos por células', 'Usa menos memória', 'Não precisa de CAS'], answer: 1, why: 'Cada thread tende a actualizar a sua célula; `sum()` agrega no fim.' },
      { q: 'Um campo `volatile int n` é incrementado com `n++` por várias threads. O resultado é…', options: ['Sempre correcto, porque `volatile` torna a operação atómica', 'Pode perder incrementos: `volatile` garante visibilidade, não atomicidade de ler-somar-escrever', 'Um erro de compilação', 'Um deadlock'], answer: 1, why: '`n++` são três passos. Usa `AtomicInteger`, `LongAdder` ou um lock.' },
      { q: 'Um `Executors.newFixedThreadPool(8)` recebe tarefas mais depressa do que as executa. O que acontece?', options: ['`submit` bloqueia o produtor', 'As tarefas acumulam-se numa `LinkedBlockingQueue` sem limite, até faltar memória', 'As tarefas excedentes são rejeitadas', 'O pool cria mais threads'], answer: 1, why: 'A fila por omissão é ilimitada, logo não há contrapressão. Para a ter, constrói um `ThreadPoolExecutor` com `ArrayBlockingQueue` e uma política de rejeição.' },
      { q: 'Num `ConcurrentHashMap` (Java 8+), duas threads fazem `put` de chaves que caem em buckets diferentes. Bloqueiam-se uma à outra?', options: ['Sim, há um lock global', 'Não: o bloqueio é por bucket, e bucket vazio usa CAS', 'Sim, se a tabela tiver menos de 16 posições', 'Só durante leituras'], answer: 1, why: 'O `synchronized` é sobre o primeiro nó do bucket; buckets distintos não competem (salvo durante um redimensionamento, em que cooperam).' },
    ] },
    { t: 'sources', items: [
      { label: 'Java SE 25: java.util.concurrent', url: 'https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/package-summary.html' },
      { label: 'JEP 444: Virtual Threads', url: 'https://openjdk.org/jeps/444' },
      { label: 'Goetz et al., Java Concurrency in Practice', url: 'https://jcip.net/' },
      { label: 'JEP 491: Synchronize Virtual Threads without Pinning (Java 24)', url: 'https://openjdk.org/jeps/491' },
      { label: 'JEP 506: Scoped Values (Java 25)', url: 'https://openjdk.org/jeps/506' },
      { label: 'Java Language Specification, 17.4 Memory Model', url: 'https://docs.oracle.com/javase/specs/jls/se25/html/jls-17.html#jls-17.4' },
      { label: 'Java SE 25: ConcurrentHashMap', url: 'https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/ConcurrentHashMap.html' },
      { label: 'Michael & Scott (1996), Simple, Fast, and Practical Non-Blocking and Blocking Concurrent Queue Algorithms', url: 'https://dl.acm.org/doi/10.1145/248052.248106' },
      { label: 'Java SE 25: LongAdder', url: 'https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/atomic/LongAdder.html' },
    ] },
  ],
}
