import type { Module } from '../types'
export const m05: Module = {
  id: 'hash', part: 'Parte 1 · Fundamentos', title: 'Tabelas de hash: HashMap por dentro', icon: '#️⃣', minutes: 60,
  summary: 'Função de hash, colisões, factor de carga, treeificação, hashCode/equals e padrões de entrevista.',
  blocks: [
    { t: 'p', text: "Uma tabela de hash mapeia chave → valor calculando `índice = hash(chave) mod capacidade`. Se duas chaves caem no mesmo índice há **colisão**, resolvida por encadeamento (lista ou árvore por bucket) ou por endereçamento aberto (sondar outras posições). O custo médio de `get`/`put` é O(1) desde que o hash espalhe bem e o factor de carga (entradas ÷ buckets) se mantenha limitado." },
    { t: 'viz', title: 'Inserções, colisões e rehash', caption: 'Capacidade inicial 4, carga máxima 0,75: ao exceder, duplica e redistribui.', variants: [{ label: 'Encadeamento', kind: 'hash' }] },
    { t: 'h', text: 'O que o HashMap do JDK faz' },
    { t: 'list', items: [
      "Capacidade sempre potência de 2 (por omissão 16), factor de carga 0,75; ao ultrapassar, duplica a tabela.",
      "Índice = `(h ^ (h >>> 16)) & (n - 1)`: mistura os bits altos nos baixos, porque a máscara só usa os baixos.",
      "Cada bucket é lista ligada; com **8 ou mais** entradas num bucket e tabela com **64 ou mais** posições, o bucket passa a árvore vermelho-preta (treeificação), voltando a lista abaixo de 6. Isto limita o pior caso a O(log n) quando as chaves são `Comparable` (ou, se não, mantém alguma ordem por hash).",
      "A ordem de iteração não é especificada. Para ordem de inserção usa `LinkedHashMap`; para ordem de chave, `TreeMap`.",
    ] },
    { t: 'callout', tone: 'trap', title: 'Contrato hashCode/equals', text: "Dois objectos iguais por `equals` têm de ter o mesmo `hashCode`. Usar como chave um objecto mutável cujo campo de hash muda depois de inserido torna a entrada irrecuperável. Preferir `record` ou classes imutáveis: o compilador gera `equals`/`hashCode` coerentes a partir dos componentes." },
    { t: 'code', title: 'Chave composta imutável com record', code: `record ZoneSlot(String zoneId, int hourOfDay) {}   // equals/hashCode gerados

Map<ZoneSlot, LongAdder> ordersPerSlot = new ConcurrentHashMap<>();
ordersPerSlot.computeIfAbsent(new ZoneSlot("MPM-01", 12), k -> new LongAdder()).increment();

// dimensionar de raiz para n entradas, sem rehash (Java 19+):
var index = HashMap.<String, Integer>newHashMap(100_000);` },
    { t: 'h', text: 'Endereçamento aberto: sondagem linear' },
    { t: 'p', text: "Guarda chaves e valores em arrays; em colisão avança para a posição seguinte. Excelente localidade de cache, mas degrada depressa com carga alta (clusters); mantém-se a carga ≤ 0,5. Remover exige cuidado: marcar a posição como vazia quebra cadeias de sondagem. Aqui reinsere-se o resto do cluster (técnica de Sedgewick), sem tombstones." },
    { t: 'src', ref: 'LinearProbingMap.put', title: 'put e get com sondagem linear' },
    { t: 'src', ref: 'LinearProbingMap.remove', title: 'remove por reinserção do cluster' },
    { t: 'complexity', rows: [
      { op: '`get` / `put` / `remove`', avg: 'O(1)', worst: 'O(log n)', note: 'JDK 8+ com bucket em árvore; O(n) se tudo colidir e não houver ordem' },
      { op: 'Iteração', avg: 'O(capacidade + n)', worst: 'O(capacidade + n)', note: 'capacidade enorme com poucos elementos custa' },
      { op: 'Rehash', avg: 'O(n)', worst: 'O(n)', note: 'amortizado nas inserções' },
    ] },
    { t: 'h', text: 'Resize: porque a potência de 2 compensa' },
    { t: 'list', items: [
      "Com `n` potência de 2, `hash & (n − 1)` substitui o resto da divisão, que é das operações inteiras mais lentas do processador.",
      "Ao duplicar de `n` para `2n`, o índice ganha **um bit**. Cada entrada do bucket `j` ou fica em `j` ou vai para `j + n`, conforme o bit `hash & n`. O bucket parte-se em dois preservando a ordem relativa, sem recalcular hashes nem comparar chaves.",
      "O hash de cada chave fica guardado no nó (`Node.hash`). Serve o resize e serve de filtro rápido no `get`: só se chama `equals` quando os hashes coincidem.",
      "A tabela é alocada no **primeiro `put`**, não no construtor. E nunca encolhe: um mapa que cresceu muito e foi esvaziado com `clear()` mantém a tabela grande (e iterá-lo continua a custar O(capacidade)).",
      "`new HashMap<>(n)` define a **capacidade**, não o número de entradas que cabem: com factor 0,75 redimensiona ao passar de `0,75·n`. Para `n` entradas sem rehash usa `HashMap.newHashMap(n)` (Java 19+), que faz a conta por ti.",
    ] },
    { t: 'h', text: 'Porque 0,75 e porque 8' },
    { t: 'p', text: "Com hashes bem distribuídos, o número de entradas por bucket segue aproximadamente uma distribuição de Poisson. Com o factor de carga 0,75, a probabilidade de um bucket ter 8 entradas é inferior a 1 em 10 milhões (o valor está tabelado no comentário do código-fonte do `HashMap`). Por isso o limiar de treeificação é 8: em uso normal quase nunca acontece, e quando acontece é sinal de hashes maus ou de ataque. Os nós de árvore ocupam cerca do dobro dos normais, daí não serem usados por omissão. Se a tabela ainda tiver menos de 64 posições, o `HashMap` prefere **redimensionar** em vez de treeificar: com poucos buckets, colisões são esperadas e espalhar resolve." },
    { t: 'p', text: "O factor 0,75 é um compromisso entre espaço e tempo: mais alto poupa memória mas alonga as cadeias; mais baixo faz o contrário e encarece a iteração. Raramente há razão para o alterar." },
    { t: 'h', text: 'Encadeamento contra endereçamento aberto' },
    { t: 'p', text: "Para sondagem linear com hash uniforme e factor de carga α, Knuth mostrou que uma pesquisa com sucesso inspecciona em média cerca de `½(1 + 1/(1−α))` posições e uma pesquisa sem sucesso (ou uma inserção) cerca de `½(1 + 1/(1−α)²)`. Com α = 0,5 são 1,5 e 2,5 posições; com α = 0,9 são 5,5 e 50,5. É por isso que tabelas com sondagem linear se mantêm a meio e as de encadeamento toleram 0,75 ou mais." },
    { t: 'list', items: [
      "**Encadeamento** (o `HashMap`): degrada suavemente, remoção trivial, mas um objecto por entrada e um salto de ponteiro por nó.",
      "**Endereçamento aberto**: tudo em arrays, muito boa localidade e sem objectos por entrada; sensível à carga e à qualidade do hash, e a remoção exige tombstones ou reinserção.",
      "No JDK, `IdentityHashMap` e o mapa interno de `ThreadLocal` usam sondagem linear. As bibliotecas de colecções de primitivos (Eclipse Collections, fastutil) também, por evitarem o boxing e os nós.",
    ] },
    { t: 'h', text: 'Quanto custa um HashMap em memória' },
    { t: 'p', text: "Cada entrada é um objecto `Node` com `hash`, `key`, `value` e `next`: tipicamente 32 bytes numa JVM de 64 bits com compressed oops, mais a posição na tabela, mais os objectos da chave e do valor (um `Integer` são 16 bytes). Um `Map<Integer, Integer>` com 1 milhão de entradas ocupa dezenas de MB para guardar 8 MB de dados. E um `HashSet<E>` é literalmente um `HashMap<E, Object>` com um valor fictício partilhado: paga o mesmo por entrada." },
    { t: 'list', items: [
      "Chaves `enum`: `EnumMap` (um array indexado pelo ordinal) e `EnumSet` (uma máscara de bits).",
      "Chaves inteiras num intervalo pequeno e denso: um `int[]` ou `long[]` indexado pela chave.",
      "Pertença sobre inteiros densos: `BitSet`, um bit por valor.",
      "Mapa pequeno e fixo: `Map.of(...)`, imutável e compacto, sem nós.",
    ] },
    { t: 'h', text: 'Funções de hash: o que pode correr mal' },
    { t: 'list', items: [
      "`String.hashCode` é o polinómio `s[0]·31^(n−1) + … + s[n−1]`, calculado uma vez e guardado no objecto. É rápido e público: `\"Aa\"` e `\"BB\"` têm o mesmo hash (2112), e concatenando-os constroem-se quantas colisões se quiser. É a base do hash flooding.",
      "`Objects.hash(a, b, c)` é cómodo mas cria um array de varargs e faz boxing dos primitivos em cada chamada; em chaves usadas em ciclos quentes, um `record` ou um `hashCode` escrito à mão evita-o.",
      "Um `hashCode` constante (`return 1`) cumpre o contrato e transforma o mapa numa única lista (ou árvore). Um `hashCode` que usa campos que o `equals` ignora viola o contrato: objectos iguais em buckets diferentes.",
      "Chaves mutáveis: a entrada fica no bucket do hash antigo e torna-se inalcançável.",
    ] },
    { t: 'code', title: 'Chave mutável: a entrada continua lá, mas ninguém a encontra', code: `var key = new ArrayList<>(List.of(1, 2));
Map<List<Integer>, String> m = new HashMap<>();
m.put(key, "x");

key.add(3);                        // o hashCode da chave mudou depois de inserida

m.get(key);                        // null: procura no bucket do hash novo
m.containsKey(List.of(1, 2));      // false: bucket certo, mas equals([1,2,3]) falha
m.size();                          // 1: a entrada existe e ocupa memória` },
    { t: 'h', text: 'HashMap e threads' },
    { t: 'list', items: [
      "`HashMap` não é thread-safe. Escritas concorrentes podem perder entradas e corromper a estrutura; em versões antigas do JDK (até ao 7) um resize concorrente podia criar um ciclo num bucket e deixar uma thread em ciclo infinito com a CPU a 100%.",
      "`ConcurrentHashMap` (Java 8+) bloqueia por bucket: CAS para inserir num bucket vazio, `synchronized` sobre o primeiro nó nos restantes. As leituras não bloqueiam. Não aceita chaves nem valores `null`.",
      "Verificar-e-depois-agir não é atómico mesmo num mapa concorrente: `if (!m.containsKey(k)) m.put(k, v)` tem uma corrida. Usa `putIfAbsent`, `computeIfAbsent`, `compute` ou `merge`, que são atómicos por chave.",
      "`Collections.synchronizedMap` serializa tudo num único lock: correcto, mas não escala. O módulo de concorrência retoma este tema.",
    ] },
    { t: 'callout', tone: 'real', title: 'Mundo real', text: "Índices de bases de dados (hash index), caches em memória (Redis usa hash tables com rehash incremental para evitar pausas), deduplicação, contagem de frequências, tabelas de símbolos de compiladores. Ataques de *hash flooding* (muitas chaves com o mesmo hash) motivaram a treeificação do Java 8 e hashes com semente aleatória noutras linguagens." },
    { t: 'usecase', title: 'Deduplicação de pedidos idempotentes', context: 'A app móvel reenvia pedidos em redes instáveis (Moçambique, 3G intermitente). O mesmo `Idempotency-Key` pode chegar várias vezes.', problem: 'Sem controlo, o cliente é cobrado duas vezes.', solution: 'Guardar chaves vistas numa tabela (Redis `SET key NX EX`, ou `ConcurrentHashMap.putIfAbsent` por instância) com TTL; o primeiro pedido processa, os repetidos devolvem a resposta guardada. Pesquisa O(1) por chave.', rejected: ['Consulta à base de dados por cada pedido: correcta mas é o gargalo no pico.', 'Bloom filter sozinho: tem falsos positivos, e bloquear um pedido legítimo é pior que processar um duplicado; serve de pré-filtro, não de decisão.'] },
    { t: 'interview', level: 'Fácil', title: 'Agrupar anagramas', statement: 'Dada uma lista de palavras em minúsculas, agrupa as que são anagramas umas das outras.', steps: [
      { title: 'O que define o grupo?', text: "Dois anagramas têm o mesmo multiconjunto de letras. Preciso de uma **chave canónica** igual para todos os anagramas e diferente para os restantes." },
      { title: 'Primeira chave: palavra ordenada', text: "`sorted(\"tea\") == \"aet\"`. Custo O(k log k) por palavra de comprimento k. Funciona." },
      { title: 'Melhor chave: contagem de letras', text: "Um vector de 26 contagens é construído em O(k). A chave é `Arrays.toString(count)` (ou uma string com as contagens). Complexidade total O(n·k)." },
      { title: 'Código', text: 'Mapa chave → lista de palavras com `computeIfAbsent`.', ref: 'Patterns.groupAnagrams' },
      { title: 'Armadilha', text: "Usar o `int[]` directamente como chave **não funciona**: arrays usam identidade em `equals`/`hashCode`. Por isso converte-se para `String` (ou `List<Integer>`)." },
    ], complexity: 'O(n·k) tempo, O(n·k) espaço (n palavras, k comprimento médio).', followups: ['E com Unicode? (mapa de contagens em vez de 26 posições)', 'Como paralelizarias? (`groupingByConcurrent` com a chave canónica)'] },
    { t: 'interview', level: 'Médio', title: 'Maior sequência consecutiva', statement: 'Dado `int[]` não ordenado, devolve o comprimento da maior sequência de inteiros consecutivos (ex.: `[100,4,200,1,3,2]` → 4). Tem de ser O(n).', steps: [
      { title: 'Ordenar é a resposta óbvia', text: "Ordenar e contar corridas: O(n log n). O enunciado exclui-a. A pista é «O(n»: algo como pesquisas O(1)." },
      { title: 'Pesquisa por pertença', text: "Meto tudo num `HashSet`. Para cada `x`, posso perguntar em O(1) se `x+1` existe." },
      { title: 'Evitar trabalho repetido', text: "Se para cada x contasse para a frente, uma sequência de tamanho L seria percorrida L vezes: O(n²). Truque: só **começar** a contar quando `x-1` não existe (x é o início da sequência). Cada elemento é então visitado no máximo duas vezes." },
      { title: 'Código', text: 'Conjunto + contagem a partir dos inícios.', ref: 'Patterns.longestConsecutive' },
      { title: 'Porque é O(n) apesar do while', text: "O `while` só corre a partir de inícios, e as sequências não se sobrepõem: a soma dos comprimentos é n." },
    ], complexity: 'O(n) tempo médio, O(n) espaço.', followups: ['E em fluxo contínuo? (união de intervalos com mapa de fronteiras ou Union-Find)', 'Qual o pior caso do HashSet aqui?'] },
    { t: 'interview', level: 'Médio', title: 'K elementos mais frequentes', statement: 'Devolve os k valores mais frequentes de um array.', steps: [
      { title: 'Contar', text: "`HashMap<valor, frequência>` em O(n)." },
      { title: 'Escolher o top-k: três opções', text: "(a) ordenar pares por frequência: O(m log m); (b) min-heap de tamanho k: O(m log k); (c) bucket sort por frequência: O(n), porque a frequência está limitada por n." },
      { title: 'Decidir', text: "Com k pequeno, a heap é simples e robusta; o bucket sort é o único O(n) estrito. Apresento (c) e menciono (b) como alternativa para fluxos." },
      { title: 'Código', text: 'Buckets indexados por frequência, percorridos do maior para o menor.', ref: 'Patterns.topKFrequent' },
    ], complexity: 'O(n) tempo e O(n) espaço.', followups: ['E se a lista não couber em memória? (Count-Min Sketch + heap)', 'Desempates? (definir comparador explícito)'] },
    { t: 'quiz', questions: [
      { q: 'Por que `HashMap` usa `(h ^ (h >>> 16)) & (n-1)` e não só `h & (n-1)`?', options: ['Para evitar números negativos', 'Porque a máscara só vê os bits baixos; o XOR traz informação dos bits altos', 'Para acelerar o `equals`', 'Para ordenar as chaves'], answer: 1, why: 'Com capacidade pequena só os bits baixos contariam; misturar os altos reduz colisões com hashes mal distribuídos.' },
      { q: 'Qual o risco de usar um `int[]` como chave de `HashMap`?', options: ['Não compila', '`equals`/`hashCode` por identidade: duas arrays iguais em conteúdo são chaves diferentes', 'Consome mais memória', 'Fica ordenado'], answer: 1, why: 'Arrays não sobrepõem `equals`/`hashCode`. Converte para `List<Integer>`, `String` ou usa um `record`.' },
      { q: 'A treeificação do HashMap garante…', options: ['O(1) sempre', 'pior caso de bucket O(log n) em vez de O(n) (com chaves comparáveis)', 'ordem de iteração', 'menos memória'], answer: 1, why: 'Buckets com ≥8 entradas (tabela ≥64) viram árvore; ajuda contra colisões patológicas e hash flooding.' },
      { q: 'Ao duplicar a tabela de `n` para `2n`, para onde pode ir uma entrada que estava no bucket `j`?', options: ['Para qualquer bucket', 'Fica em `j` ou vai para `j + n`, conforme um bit do hash', 'Vai sempre para `2j`', 'Fica sempre em `j`'], answer: 1, why: 'A máscara ganha um bit. Se `hash & n` é 0 o índice não muda; se é 1 soma-se `n`. Não é preciso recalcular o hash.' },
      { q: 'Queres um mapa para 1 000 entradas sem nenhum rehash. O que escreves?', options: ['`new HashMap<>(1000)`', '`HashMap.newHashMap(1000)`', '`new HashMap<>()` e confias no JIT', '`new TreeMap<>()`'], answer: 1, why: '`new HashMap<>(1000)` dá capacidade 1024 e limiar 768: redimensiona antes das 1 000. `newHashMap` (Java 19+) calcula a capacidade a partir do número de entradas.' },
    ] },
    { t: 'sources', items: [
      { label: 'Java SE 25: ConcurrentHashMap', url: 'https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/ConcurrentHashMap.html' },
      { label: 'JEP 180: Handle Frequent HashMap Collisions with Balanced Trees', url: 'https://openjdk.org/jeps/180' },
      { label: 'Knuth, The Art of Computer Programming, vol. 3, sec. 6.4 (Hashing)', url: 'https://www-cs-faculty.stanford.edu/~knuth/taocp.html' },
      { label: 'Java SE 25: HashMap', url: 'https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/HashMap.html' },
      { label: 'OpenJDK: HashMap.java (treeify, spread)', url: 'https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/util/HashMap.java' },
      { label: 'Sedgewick & Wayne, 3.4 Hash Tables', url: 'https://algs4.cs.princeton.edu/34hash/' },
      { label: 'Redis: incremental rehashing (dict.c)', url: 'https://github.com/redis/redis/blob/unstable/src/dict.c' },
    ] },
  ],
}
