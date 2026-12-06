import type { Module } from '../types'
export const m03: Module = {
  id: 'listas', part: 'Parte 1 · Fundamentos', title: 'Listas ligadas e técnicas de ponteiros', icon: '🔗', minutes: 45,
  summary: 'Inverter, detectar ciclos (Floyd), fundir, nó sentinela e quando evitar LinkedList.',
  blocks: [
    { t: 'p', text: "Numa lista ligada cada nó guarda o valor e uma referência para o seguinte. Inserir ou remover num nó já conhecido é O(1); aceder ao i-ésimo é O(n). Em Java, `java.util.LinkedList` quase nunca é a melhor escolha: cada elemento custa um objecto de nó (cabeçalho + 3 referências), a travessia salta pela memória e `ArrayDeque` ganha como fila ou pilha." },
    { t: 'callout', tone: 'real', title: 'Onde a lista ligada ainda aparece', text: "No `LinkedHashMap` (ordem de inserção ou de acesso, base do LRU), em listas de espera intrusivas do kernel Linux, e em estruturas persistentes/imutáveis (listas funcionais partilham a cauda). Em entrevistas serve para treinar manipulação de referências." },
    { t: 'h', text: 'As quatro técnicas que resolvem quase tudo' },
    { t: 'list', items: [
      "**Nó sentinela (dummy)**: elimina o caso especial de alterar a cabeça.",
      "**Dois ponteiros a velocidades diferentes** (lento/rápido): meio da lista, ciclos.",
      "**Dois ponteiros com avanço desfasado** (lead/lag): n-ésimo a contar do fim.",
      "**Inversão in-place**: guardar `next` antes de partir a ligação.",
    ] },
    { t: 'src', ref: 'ListAlgos.reverse', title: 'Inverter uma lista (iterativo)' },
    { t: 'src', ref: 'ListAlgos.hasCycle', title: 'Detectar ciclo (Floyd, tartaruga e lebre)' },
    { t: 'callout', tone: 'info', title: 'Porque o Floyd funciona', text: "Se há ciclo, quando ambos entram nele a distância entre lento e rápido diminui 1 por passo (o rápido avança 2, o lento 1), por isso acabam por coincidir. Sem ciclo, o rápido chega a `null`. Para achar o início do ciclo: depois de se encontrarem, repõe um ponteiro na cabeça e avança ambos 1 de cada vez; encontram-se à entrada." },
    { t: 'src', ref: 'ListAlgos.mergeTwo', title: 'Fundir duas listas ordenadas' },
    { t: 'src', ref: 'ListAlgos.removeNthFromEnd', title: 'Remover o n-ésimo nó a contar do fim' },
    { t: 'h', text: 'Encontrar a entrada do ciclo: a conta completa' },
    { t: 'p', text: "Seja `a` a distância da cabeça à entrada do ciclo, `b` a distância da entrada ao ponto de encontro e `c` o comprimento do ciclo. Quando se encontram, o lento andou `a + b` e o rápido o dobro, `2(a + b)`. O rápido andou a mais um número inteiro de voltas: `2(a + b) = a + b + k·c`, logo `a + b = k·c`, ou seja `a = k·c − b`. Partindo do ponto de encontro (que está `b` passos depois da entrada) e andando `a` passos, chega-se exactamente à entrada. Um ponteiro que parte da cabeça também lá chega em `a` passos: por isso se encontram na entrada." },
    { t: 'code', title: 'Início do ciclo em O(n) tempo e O(1) espaço', code: `static ListNode cycleStart(ListNode head) {
    ListNode slow = head, fast = head;
    while (fast != null && fast.next != null) {
        slow = slow.next;
        fast = fast.next.next;
        if (slow == fast) {                      // encontro dentro do ciclo
            ListNode p = head;
            while (p != slow) { p = p.next; slow = slow.next; }
            return p;                            // entrada do ciclo
        }
    }
    return null;                                 // sem ciclo
}` },
    { t: 'callout', tone: 'real', title: 'O Floyd fora das listas', text: "Qualquer sequência `x, f(x), f(f(x)), …` sobre um conjunto finito é uma lista ligada implícita que acaba num ciclo. O mesmo algoritmo detecta ciclos em geradores pseudo-aleatórios, é a base do método rho de Pollard para factorização e resolve o problema «número duplicado num array de 1..n» sem memória extra, tratando `i → a[i]` como ponteiro." },
    { t: 'h', text: 'LinkedList do JDK por dentro' },
    { t: 'list', items: [
      "É uma lista **duplamente ligada** com referências `first` e `last`; cada nó tem `item`, `next` e `prev`. Implementa `List` e `Deque`.",
      "`get(i)` escolhe a ponta mais próxima (se `i` está na primeira metade parte de `first`, senão de `last`) e percorre: continua a ser O(n).",
      "Um `for (int i = 0; i < list.size(); i++) list.get(i)` é por isso **O(n²)**. O for-each usa o iterador e é O(n).",
      "A inserção O(1) «no meio» só é real se já tiveres a posição: é o que o `ListIterator` oferece (`add`, `remove` e `set` na posição do cursor). Com `add(i, x)` pagas primeiro O(n) para lá chegar.",
      "Memória: numa JVM de 64 bits com compressed oops, cada nó ocupa tipicamente 24 bytes (cabeçalho de 12 + três referências de 4), contra 4 bytes por posição no array de um `ArrayList`. E cada nó é uma alocação separada, espalhada pelo heap.",
    ] },
    { t: 'complexity', title: 'ArrayList, LinkedList e ArrayDeque lado a lado', rows: [
      { op: 'Acesso por índice', avg: 'O(1) / O(n) / —', worst: 'O(1) / O(n) / —', note: '`ArrayDeque` não expõe acesso por índice' },
      { op: 'Inserir/remover no fim', avg: 'O(1) / O(1) / O(1)', worst: 'O(n) / O(1) / O(n)', note: 'pior caso dos arrays = redimensionamento (amortizado O(1))' },
      { op: 'Inserir/remover no início', avg: 'O(n) / O(1) / O(1)', worst: 'O(n) / O(1) / O(n)', note: '`ArrayList` desloca tudo' },
      { op: 'Remover no cursor de um iterador', avg: 'O(n) / O(1) / O(n)', worst: 'O(n) / O(1) / O(n)', note: 'o único caso em que a lista ligada ganha' },
    ] },
    { t: 'h', text: 'Lista duplamente ligada com sentinelas' },
    { t: 'p', text: "Com um nó sentinela em cada ponta (`head` e `tail`, sem dados), nenhum nó real tem `prev` ou `next` a `null`. Inserir e remover deixam de ter casos especiais para «primeiro» e «último»: são sempre quatro atribuições. É a estrutura da cache LRU do módulo de caches." },
    { t: 'code', title: 'unlink e addFirst sem um único if', code: `final class Node { int key, val; Node prev, next; }

final class DList {
    final Node head = new Node(), tail = new Node();      // sentinelas
    DList() { head.next = tail; tail.prev = head; }

    void unlink(Node x) {                                 // O(1) dado o nó
        x.prev.next = x.next;
        x.next.prev = x.prev;
    }
    void addFirst(Node x) {
        x.next = head.next;
        x.prev = head;
        head.next.prev = x;
        head.next = x;
    }
    Node last() { return tail.prev == head ? null : tail.prev; }
}` },
    { t: 'callout', tone: 'trap', title: 'A ordem das atribuições', text: "O erro típico é escrever por cima de uma referência antes de a guardar, perdendo o resto da lista. Regra prática: primeiro liga o nó novo aos vizinhos (não estraga nada), só depois altera os vizinhos. Em caso de dúvida desenha três caixas e as setas antes e depois; em entrevista é o que se espera que faças." },
    { t: 'h', text: 'Recursão, ordenação e imutabilidade' },
    { t: 'list', items: [
      "**Recursão**: inverter ou fundir recursivamente é elegante, mas usa um frame de pilha por nó. Uma lista com centenas de milhares de nós acaba em `StackOverflowError`. As versões iterativas deste módulo usam O(1) de espaço.",
      "**Ordenar uma lista ligada**: o algoritmo natural é o merge sort (achar o meio com lento/rápido, ordenar as metades, fundir com `mergeTwo`): O(n log n) sem acesso por índice. Quicksort e heapsort dependem de acesso aleatório.",
      "**O que o JDK faz**: `List.sort` copia a lista para um array, ordena o array e volta a escrever os elementos pelo iterador. Ordenar uma `LinkedList` funciona e é O(n log n), mas não é feito sobre os nós.",
      "**Listas imutáveis**: numa lista ligada simples imutável, acrescentar à cabeça cria um nó que aponta para a lista antiga, sem copiar nada. Várias versões partilham a cauda. É a base das estruturas persistentes das linguagens funcionais.",
    ] },
    { t: 'usecase', title: 'Fila de pedidos por restaurante com cancelamento', context: 'Cada restaurante tem uma fila de pedidos por preparar; clientes podem cancelar a qualquer momento.', problem: 'Cancelar um pedido a meio de um `ArrayList` desloca todos os seguintes. Com listas ligadas simples o cancelamento é O(1) mas só se tivermos o nó, e procurá-lo é O(n).', solution: 'Lista duplamente ligada com um `HashMap<idPedido, Nó>` ao lado: localizar O(1) e remover O(1). É exactamente a estrutura do LRU (módulo 14), aplicada a uma fila.', rejected: ['`LinkedList.remove(Object)`: percorre a lista, O(n).', '`PriorityQueue.remove(Object)`: também O(n); marcar como cancelado e ignorar ao retirar (lazy deletion) é alternativa válida quando os cancelamentos são raros.'] },
    { t: 'interview', level: 'Médio', title: 'Inverter e depois decidir se é palíndromo', statement: 'Dada uma lista ligada de inteiros, diz se é palíndromo em O(n) tempo e O(1) espaço extra.', steps: [
      { title: 'Solução simples', text: "Copiar os valores para um array e comparar extremos: O(n) tempo, O(n) espaço. Válida, mas o enunciado pede O(1)." },
      { title: 'Ideia: comparar a primeira metade com a segunda invertida', text: "Se inverter a segunda metade in-place, posso percorrer as duas metades juntas. Preciso do meio: ponteiros lento/rápido." },
      { title: 'Achar o meio', text: "Quando `fast` chega ao fim, `slow` está no meio. Em comprimento ímpar, `slow` fica no elemento central; invertendo a partir de `slow`, o central fica no fim da segunda metade e compara-se consigo próprio sem problema." },
      { title: 'Inverter a segunda metade e comparar', text: "Reutilizo o `reverse` já testado.", code: `static boolean isPalindrome(ListNode head) {
    if (head == null || head.next == null) return true;
    ListNode slow = head, fast = head;
    while (fast != null && fast.next != null) { slow = slow.next; fast = fast.next.next; }
    ListNode second = ListAlgos.reverse(slow);   // segunda metade invertida
    ListNode a = head, b = second;
    boolean ok = true;
    while (b != null) {                          // b é a mais curta (ou igual)
        if (a.val != b.val) { ok = false; break; }
        a = a.next; b = b.next;
    }
    ListAlgos.reverse(second);                   // opcional: repor a lista original
    return ok;
}` },
      { title: 'Casos limite a mencionar', text: "Lista vazia, um elemento, dois elementos iguais, comprimento ímpar. Repor a lista é boa prática se o chamador não espera mutação (e relevante em código concorrente)." },
    ], complexity: 'O(n) tempo, O(1) espaço extra.', followups: ['Como seria numa lista duplamente ligada? (dois ponteiros a partir das pontas)', 'E se a lista for imutável? (voltar ao array ou usar recursão com pilha implícita, O(n) espaço)'] },
    { t: 'interview', level: 'Fácil', title: 'Intersecção de duas listas', statement: 'Duas listas ligadas simples podem partilhar a cauda (a partir de certo nó são os mesmos objectos). Devolve o primeiro nó comum, ou `null`. O(n + m) tempo e O(1) espaço.', steps: [
      { title: 'Com memória', text: "Meter os nós da lista A num `HashSet` (por identidade) e percorrer B até achar um que lá esteja: O(n + m) tempo, O(n) espaço. Correcta; o enunciado pede O(1)." },
      { title: 'O problema é o desalinhamento', text: "Se as duas listas tivessem o mesmo comprimento, bastava avançar em paralelo e comparar referências. A diferença de comprimentos é que desalinha os ponteiros." },
      { title: 'Alinhar sem medir', text: "Faz cada ponteiro percorrer **as duas listas**: `p` percorre A e depois B; `q` percorre B e depois A. Ambos andam `n + m` nós no total, logo chegam à parte comum ao mesmo tempo. Se não houver intersecção, chegam os dois a `null` no mesmo passo e o ciclo termina.", code: `static ListNode intersection(ListNode a, ListNode b) {
    ListNode p = a, q = b;
    while (p != q) {                       // compara referências, não valores
        p = (p == null) ? b : p.next;
        q = (q == null) ? a : q.next;
    }
    return p;                              // nó comum, ou null
}` },
      { title: 'Porque termina', text: "Cada ponteiro muda de lista uma única vez, ao chegar a `null`. Ao fim de `n + m + 1` passos, no máximo, estão os dois em `null` e `p == q`. Não há ciclo infinito mesmo sem intersecção." },
    ], complexity: 'O(n + m) tempo, O(1) espaço.', followups: ['Alternativa explícita? (medir os dois comprimentos, avançar a diferença na lista mais longa, depois avançar em paralelo)', 'E se uma das listas puder ter um ciclo? (detectar primeiro com Floyd; os casos multiplicam-se)'] },
    { t: 'quiz', questions: [
      { q: 'Porque se usa um nó sentinela na fusão de listas?', options: ['Para acelerar o ciclo', 'Para não tratar separadamente a escolha da cabeça do resultado', 'Para evitar recursão', 'Para ordenar'], answer: 1, why: 'Sem sentinela é preciso um `if` para inicializar a cabeça; com ela, `tail.next` é sempre válido.' },
      { q: 'Em Java, para implementar uma fila ou pilha, qual a escolha habitual?', options: ['`LinkedList`', '`Stack`', '`ArrayDeque`', '`Vector`'], answer: 2, why: '`ArrayDeque` é um array circular: menos memória por elemento e melhor localidade. `Stack` e `Vector` são legados sincronizados.' },
      { q: 'Qual o custo de `for (int i = 0; i < list.size(); i++) soma += list.get(i)` sobre uma `LinkedList` com n elementos?', options: ['O(n)', 'O(n log n)', 'O(n²)', 'O(1)'], answer: 2, why: 'Cada `get(i)` percorre até n/2 nós. Com for-each (iterador) o mesmo ciclo é O(n).' },
      { q: 'No Floyd, depois de lento e rápido se encontrarem, como se acha a entrada do ciclo?', options: ['Continua-se até o rápido chegar a `null`', 'Repõe-se um ponteiro na cabeça e avançam ambos um passo de cada vez até coincidirem', 'Inverte-se a lista', 'Conta-se o comprimento total e divide-se por 2'], answer: 1, why: 'Da igualdade `a + b = k·c` sai `a = k·c − b`: a distância da cabeça à entrada é a mesma (módulo voltas) que do ponto de encontro à entrada.' },
    ] },
    { t: 'sources', items: [
      { label: 'OpenJDK: LinkedList.java (source)', url: 'https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/util/LinkedList.java' },
      { label: 'Sedgewick & Wayne, 1.3 Bags, Queues, and Stacks (listas ligadas)', url: 'https://algs4.cs.princeton.edu/13stacks/' },
      { label: 'Java SE 25: LinkedList', url: 'https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/LinkedList.html' },
      { label: 'Floyd cycle detection (Knuth, TAOCP vol. 2, ex. 3.1-6)', url: 'https://www-cs-faculty.stanford.edu/~knuth/taocp.html' },
      { label: 'JEP 431: Sequenced Collections', url: 'https://openjdk.org/jeps/431' },
    ] },
  ],
}
