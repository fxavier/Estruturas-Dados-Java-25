import type { Module } from '../types'
export const m08: Module = {
  id: 'heaps', part: 'Parte 3 · Árvores', title: 'Heaps e filas de prioridade', icon: '⛰️', minutes: 60,
  summary: 'Heap binário em array, sift-up/down, PriorityQueue, Top-K, mediana em fluxo, fusão de k listas.',
  blocks: [
    { t: 'p', text: "Um **heap binário** é uma árvore binária completa (preenchida nível a nível, da esquerda para a direita) com a propriedade de heap: em min-heap, cada pai ≤ filhos. Por ser completa, cabe num array sem ponteiros: filhos de `i` em `2i+1` e `2i+2`, pai em `(i-1)/2`. Dá acesso ao mínimo em O(1) e inserção/remoção do mínimo em O(log n)." },
    { t: 'viz', title: 'Inserções (sift-up) e extractMin (sift-down)', variants: [{ label: 'Min-heap', kind: 'heap' }] },
    { t: 'src', ref: 'MinHeap.offer', title: 'offer com sift-up' },
    { t: 'src', ref: 'MinHeap.poll', title: 'poll com sift-down' },
    { t: 'callout', tone: 'info', title: 'Construir em O(n)', text: "Inserir n elementos um a um custa O(n log n). Mas fazer `siftDown` de cada nó interno, do último pai até à raiz, constrói o heap em O(n): a maioria dos nós está perto das folhas e desce pouco. É o `PriorityQueue(Collection)` do JDK." },
    { t: 'h', text: 'PriorityQueue do JDK' },
    { t: 'list', items: [
      "Min-heap por omissão (ordem natural); para max-heap passa `Comparator.reverseOrder()`.",
      "`offer`/`poll` O(log n), `peek` O(1), `remove(Object)` O(n), `contains` O(n).",
      "A iteração e o `toString` **não** estão por ordem de prioridade (é a ordem do array interno).",
      "Não é thread-safe; para concorrência usa `PriorityBlockingQueue`.",
      "Não suporta decrease-key: no Dijkstra insere-se uma entrada nova e ignoram-se as obsoletas (lazy deletion).",
    ] },
    { t: 'complexity', rows: [
      { op: '`peek`', avg: 'O(1)', worst: 'O(1)' },
      { op: '`offer` / `poll`', avg: 'O(log n)', worst: 'O(log n)' },
      { op: 'Construir com n elementos', avg: 'O(n)', worst: 'O(n)', note: 'heapify de baixo para cima' },
      { op: '`remove(Object)`', avg: 'O(n)', worst: 'O(n)', note: 'procura linear' },
    ] },
    { t: 'h', text: 'Porque construir é O(n): a soma' },
    { t: 'p', text: "O argumento «n nós × O(log n) cada» dá O(n log n), que é verdadeiro mas folgado. O `siftDown` de um nó custa a sua **altura**, não a profundidade, e numa árvore completa quase todos os nós estão em baixo: metade são folhas (custo 0), um quarto tem altura 1, um oitavo altura 2… O total é `n/4·1 + n/8·2 + n/16·3 + …`, e como a série `Σ h/2^h` converge para 2, a soma é inferior a `n`. Inserir um a um com `siftUp` é diferente: aí o custo é a profundidade, e a metade dos nós que são folhas paga log n cada." },
    { t: 'code', title: 'heapify de baixo para cima (Floyd)', code: `static void heapify(int[] a) {                       // transforma a num min-heap, O(n)
    for (int i = a.length / 2 - 1; i >= 0; i--)      // do último pai até à raiz
        siftDown(a, i, a.length);
}

static void siftDown(int[] a, int i, int n) {        // heap em a[0..n)
    while (2 * i + 1 < n) {
        int c = 2 * i + 1;
        if (c + 1 < n && a[c + 1] < a[c]) c++;       // o menor dos dois filhos
        if (a[i] <= a[c]) break;                     // propriedade de heap reposta
        int t = a[i]; a[i] = a[c]; a[c] = t;
        i = c;
    }
}` },
    { t: 'h', text: 'Heapsort' },
    { t: 'p', text: "Constrói um **max-heap** sobre o array (O(n)); depois, repetidamente, troca a raiz (o máximo) com a última posição do heap, encolhe o heap em um e faz `siftDown` da nova raiz. O array fica ordenado de trás para a frente, in-place. São O(n log n) no **pior caso** e O(1) de espaço extra, o que nenhum dos outros algoritmos clássicos oferece em simultâneo. Na prática perde para o quicksort por saltar pelo array (má localidade de cache) e não é estável; por isso aparece sobretudo como rede de segurança, quando um quicksort detecta que está a degenerar (introsort)." },
    { t: 'h', text: 'PriorityQueue por dentro e as suas armadilhas' },
    { t: 'list', items: [
      "O estado é um `Object[] queue` (capacidade inicial 11) e um `size`. Cresce como o `ArrayDeque`: duplica enquanto é pequeno, 50% depois.",
      "`new PriorityQueue<>(colecção)` constrói com heapify em O(n). Já `addAll` sobre uma fila existente faz `n` inserções: O(n log n).",
      "**Não é estável**: elementos com a mesma prioridade saem por ordem arbitrária, não por ordem de chegada. Se precisas de FIFO entre iguais, junta um número de sequência ao comparador.",
      "**Alterar a prioridade de um elemento que está lá dentro corrompe o heap em silêncio**: a estrutura não sabe que a chave mudou e a posição fica errada. Remove, altera e volta a inserir (ou insere uma entrada nova e ignora a antiga).",
      "`remove(Object)` e `contains` são O(n) porque um heap só está ordenado ao longo dos caminhos raiz-folha: não há como procurar sem varrer.",
    ] },
    { t: 'code', title: 'Desempate determinístico com número de sequência', code: `record Job(int priority, long seq, String orderId) {}

var seq = new AtomicLong();
var queue = new PriorityQueue<Job>(
        Comparator.comparingInt(Job::priority).thenComparingLong(Job::seq));

queue.offer(new Job(1, seq.getAndIncrement(), "A-17"));
queue.offer(new Job(1, seq.getAndIncrement(), "A-18"));   // mesma prioridade: sai depois do A-17

// Max-heap de inteiros: nunca (a, b) -> b - a, que transborda com valores extremos
var maxHeap = new PriorityQueue<Integer>(Comparator.reverseOrder());` },
    { t: 'h', text: 'Decrease-key: três formas de viver sem ele' },
    { t: 'list', items: [
      "**Lazy deletion**: insere uma entrada nova com a prioridade actualizada e, ao fazer `poll`, descarta as que já não correspondem ao estado actual. É o que se faz no Dijkstra com `PriorityQueue`. O heap pode chegar a ter uma entrada por aresta em vez de uma por nó, o que só acrescenta um factor constante ao logaritmo.",
      "**Heap indexado**: um array extra `pos[id]` diz onde cada elemento está no heap, actualizado em cada troca. Alterar a prioridade passa a ser um `siftUp` ou `siftDown` a partir dessa posição: O(log n). Exige ids inteiros e implementação própria.",
      "**`TreeSet`/`TreeMap` em vez de heap**: `remove` + `add` em O(log n), e ainda dá mínimo, máximo e vizinhos. Constantes maiores e exige um comparador sem empates (ver a armadilha no módulo de árvores).",
    ] },
    { t: 'callout', tone: 'info', title: 'Outros heaps', text: "Um heap **d-ário** (cada nó com d filhos, tipicamente 4) é mais baixo: `siftUp` fica mais barato e `siftDown` compara mais filhos por nível, mas contíguos em memória. O heap de **Fibonacci** dá decrease-key em O(1) amortizado e melhora o Dijkstra em teoria para O(E + V log V); as constantes e a complexidade de implementação fazem com que quase nunca compense. Um heap **min-max** ou dois heaps com lazy deletion dão acesso às duas pontas." },
    { t: 'complexity', title: 'Top-K de n elementos: as três abordagens', rows: [
      { op: 'Ordenar tudo e cortar', avg: 'O(n log n)', worst: 'O(n log n)', note: 'simples; desperdiça trabalho quando k é pequeno' },
      { op: 'Min-heap de tamanho k', avg: 'O(n log k)', worst: 'O(n log k)', note: 'O(k) de memória; funciona em fluxo, sem ter os dados todos' },
      { op: 'Quickselect + ordenar os k', avg: 'O(n + k log k)', worst: 'O(n²)', note: 'precisa de todos os dados em memória e altera o array' },
      { op: 'heapify + k × `poll`', avg: 'O(n + k log n)', worst: 'O(n + k log n)', note: 'bom quando k é pequeno e os dados já estão num array' },
    ] },
    { t: 'callout', tone: 'real', title: 'Mundo real', text: "Escalonadores (o `ScheduledThreadPoolExecutor` usa uma fila de atraso baseada em heap), simulação de eventos discretos, Dijkstra e Prim, compressão de Huffman, Top-K em fluxos, e `Timer`. Sistemas de timers de alto volume usam hierarchical timing wheels (Kafka) por terem inserção O(1)." },
    { t: 'usecase', title: 'Atribuição do estafeta mais próximo', context: 'Cada novo pedido deve ser oferecido aos 5 estafetas disponíveis mais próximos.', problem: 'Ordenar todos os estafetas da zona por distância a cada pedido é O(m log m) com m na ordem das centenas.', solution: 'Percorrer os estafetas mantendo um max-heap de tamanho 5 pela distância (a raiz é o pior dos 5 melhores): O(m log 5). Para m muito grande, restringir previamente por células geográficas (módulo 18).', rejected: ['Ordenação completa: desperdiça trabalho para obter só 5.', 'Escolher só o mais próximo e escalar em cascata: aumenta a latência quando recusa.'] },
    { t: 'src', ref: 'HeapProblems.kLargest', title: 'Top-K: min-heap de tamanho k' },
    { t: 'interview', level: 'Difícil', title: 'Mediana de um fluxo de dados', statement: 'Implementa `add(int x)` e `median()` sobre um fluxo. `median()` deve ser rápido.', steps: [
      { title: 'Soluções ingénuas', text: "Lista ordenada com inserção ordenada: add O(n), median O(1). Array não ordenado e quickselect a cada pedido: median O(n). Nenhuma serve para um fluxo intenso." },
      { title: 'Ideia estrutural', text: "A mediana separa a metade inferior da superior. Só preciso do **maior da inferior** e do **menor da superior**: max-heap `lo` + min-heap `hi`." },
      { title: 'Invariantes', text: "(1) `max(lo) ≤ min(hi)`; (2) `|lo| = |hi|` ou `|lo| = |hi| + 1`." },
      { title: 'Como manter com poucos casos', text: "Inserir sempre em `lo`, mover o maior de `lo` para `hi` (garante a invariante 1), e se `hi` ficou maior, devolver o menor de `hi` a `lo` (garante 2)." },
      { title: 'Código', text: 'add O(log n), median O(1).', ref: 'HeapProblems.MedianFinder' },
      { title: 'Extensão', text: "Remoção arbitrária ou janela deslizante: precisa de remoção lazy (mapa de atrasados) ou de uma árvore ordenada por contagem." },
    ], complexity: 'add O(log n), median O(1), espaço O(n).', followups: ['Mediana numa janela deslizante de tamanho k?', 'E se os valores estiverem em 0..100? (contagens + busca por cumulativo)'] },
    { t: 'interview', level: 'Difícil', title: 'Fundir k listas ordenadas', statement: 'Funde `k` listas ordenadas numa única lista ordenada, com `N` elementos no total.', steps: [
      { title: 'Opção ingénua', text: "Juntar tudo e ordenar: O(N log N), ignora que as listas já estão ordenadas." },
      { title: 'Fusão par a par', text: "Fundir sequencialmente listas de comprimento crescente custa O(N·k) no pior caso; fundir em torneio (divide e conquista) dá O(N log k)." },
      { title: 'Heap com k cabeças', text: "Em cada momento o próximo elemento do resultado é o menor entre as k cabeças. Min-heap de k entradas `(valor, lista, índice)`: extrair o mínimo, avançar na lista de origem, reinserir." },
      { title: 'Código', text: 'Record local para o par e comparador por valor.', ref: 'HeapProblems.mergeK' },
      { title: 'Aplicação real', text: "É a fase de fusão da ordenação externa e da fusão de SSTables numa LSM-tree (módulo 17)." },
    ], complexity: 'O(N log k) tempo, O(k) espaço auxiliar (mais o resultado).', followups: ['E com listas ligadas em vez de arrays? (a mesma heap, sem índice)', 'E se uma lista for infinita (stream)? (heap lazy, o próximo elemento é puxado a pedido)'] },
    { t: 'interview', level: 'Médio', title: 'Número mínimo de estafetas para as janelas de entrega', statement: 'Cada entrega ocupa um estafeta durante um intervalo `[início, fim)`. Dado `int[][] intervals`, qual o número mínimo de estafetas para que nenhuma entrega fique à espera? (É o problema clássico das salas de reunião.)', steps: [
      { title: 'Reformular', text: "A resposta é o **máximo de intervalos activos em simultâneo**. Qualquer instante com `m` entregas a decorrer exige `m` estafetas, e `m` no pior instante chega." },
      { title: 'Processar por ordem de início', text: "Ordeno por início. Ao chegar uma entrega, a única pergunta é: **algum estafeta já acabou?** Basta olhar para o que acaba mais cedo; se nem esse acabou, nenhum acabou." },
      { title: 'Estrutura certa', text: "«O menor fim entre os activos», com inserções e remoções: min-heap de horas de fim. Se `peek() <= início`, esse estafeta fica livre (`poll`) e é reutilizado. Em qualquer caso insere-se o fim da nova entrega. O tamanho final do heap é a resposta.", code: `static int minCouriers(int[][] intervals) {              // cada um é [início, fim)
    Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));
    var ends = new PriorityQueue<Integer>();             // fins das entregas em curso
    for (int[] iv : intervals) {
        if (!ends.isEmpty() && ends.peek() <= iv[0]) ends.poll();   // reutiliza quem acabou primeiro
        ends.offer(iv[1]);
    }
    return ends.size();
}` },
      { title: 'Porque basta um poll por entrega', text: "Cada entrega nova precisa de um só estafeta, por isso libertar um chega. O heap só cresce quando ninguém está livre, e nunca diminui: o tamanho final é o máximo atingido. Verificação com `[0,30) [5,10) [15,20)`: heap {30}; depois {10, 30}; em 15, o 10 já acabou e é reutilizado: {20, 30}. Resposta 2." },
      { title: 'Alternativa sem heap', text: "Varrimento de eventos: separar inícios (+1) e fins (−1), ordenar e acumular, guardando o máximo. Em empate, processar o fim antes do início, porque os intervalos são semiabertos. Mesmo O(n log n); a versão com heap adapta-se melhor se for preciso saber **qual** estafeta fica com cada entrega." },
    ], complexity: 'O(n log n) tempo (ordenação mais n operações no heap), O(n) espaço.', followups: ['Como devolver a atribuição entrega → estafeta? (guardar no heap o par (fim, idEstafeta))', 'E se as entregas chegarem em fluxo, já ordenadas por início? (o mesmo heap, sem a ordenação)'] },
    { t: 'quiz', questions: [
      { q: 'Num min-heap em array, onde está o pai do índice 9?', options: ['4', '3', '5', '9/2 arredondado para cima'], answer: 0, why: '(9-1)/2 = 4. Filhos de i são 2i+1 e 2i+2.' },
      { q: 'Para obter os k maiores de n elementos com memória O(k) usa-se…', options: ['max-heap de tamanho n', 'min-heap de tamanho k', 'ordenar tudo', 'HashSet'], answer: 1, why: 'A raiz do min-heap é o menor dos k melhores; só é substituída se aparecer algo maior.' },
      { q: 'Porque não iterar uma `PriorityQueue` para ver a ordem de prioridade?', options: ['Dá excepção', 'A iteração segue o array interno, não está ordenada', 'Remove os elementos', 'É O(n²)'], answer: 1, why: 'Só `poll` garante a ordem. Para ordenar, retira repetidamente.' },
      { q: 'Porque construir um heap com `siftDown` de baixo para cima é O(n) e não O(n log n)?', options: ['Porque o JIT optimiza o ciclo', 'Porque o custo de cada nó é a sua altura, e a maioria dos nós está perto das folhas', 'Porque só se processam as folhas', 'Porque o array já vem ordenado'], answer: 1, why: 'Metade dos nós são folhas (custo 0), um quarto tem altura 1, e assim por diante. A soma Σ h·n/2^(h+1) é inferior a n.' },
      { q: 'Alteras o campo de prioridade de um objecto que já está dentro de uma `PriorityQueue`. O que acontece?', options: ['A fila reordena-se automaticamente', 'Nada garante a ordem: o heap fica inconsistente sem qualquer erro', 'Lança `ConcurrentModificationException`', 'O objecto é removido'], answer: 1, why: 'O heap não observa os elementos. Remove e volta a inserir, ou insere uma entrada nova e descarta a obsoleta no `poll` (lazy deletion).' },
    ] },
    { t: 'sources', items: [
      { label: 'OpenJDK: PriorityQueue.java (source)', url: 'https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/util/PriorityQueue.java' },
      { label: 'CLRS, Cap. 6 (Heapsort e construção em tempo linear)', url: 'https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/' },
      { label: 'Java SE 25: PriorityQueue', url: 'https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/PriorityQueue.html' },
      { label: 'Floyd (1964), Algorithm 245: Treesort 3, construção em O(n)', url: 'https://dl.acm.org/doi/10.1145/355588.365103' },
      { label: 'Sedgewick & Wayne, 2.4 Priority Queues', url: 'https://algs4.cs.princeton.edu/24pq/' },
      { label: 'Confluent: Hierarchical timing wheels (Kafka)', url: 'https://www.confluent.io/blog/apache-kafka-purgatory-hierarchical-timing-wheels/' },
    ] },
  ],
}
