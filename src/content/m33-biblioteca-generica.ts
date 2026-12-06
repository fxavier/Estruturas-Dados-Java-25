import type { Module } from '../types'
export const m33: Module = {
  id: 'biblioteca-generica', part: 'Parte 7 · Implementação de referência', title: 'Biblioteca genérica: da interface à implementação', icon: '🧬', minutes: 130,
  summary: 'Todas as estruturas implementadas em Java 25 com genéricos e Javadoc: primeiro o contrato (interface), depois a classe.',
  blocks: [
    { t: 'p', text: "Os módulos anteriores mostram cada estrutura pelo ângulo que interessa ao tema. Este junta tudo numa pequena biblioteca coerente, o pacote `eda.adt` do laboratório: **13 interfaces, 13 classes genéricas e uma classe de métodos genéricos**, todas com Javadoc e testadas contra as equivalentes de `java.util` com milhares de operações aleatórias." },
    { t: 'p', text: "Cada secção segue a mesma ordem: **primeiro a interface, com todos os métodos da estrutura** (o que ela promete), **depois a classe que a implementa** (como cumpre). Os blocos de código são os ficheiros reais; os mais longos abrem recolhidos." },
    { t: 'callout', tone: 'info', title: 'Como ler este módulo', text: "Lê a interface e tenta escrever a classe antes de abrir a implementação. Depois compara. Para correr os testes: `cd laboratorio && mvn test` (classe `AdtTest`)." },

    { t: 'h', text: 'Porquê interface primeiro' },
    { t: 'list', items: [
      "**O contrato fica separado do mecanismo.** `ListADT<E>` diz o que é uma lista; `DynamicArrayList<E>` e `LinkedDeque<E>` são duas formas de o ser, com custos diferentes.",
      "**O código cliente depende da interface.** Quem recebe um `QueueADT<Pedido>` não sabe nem precisa de saber se por baixo está um array circular; trocar a implementação não o afecta.",
      "**Os testes escrevem-se uma vez.** No laboratório, a mesma bateria `checkList(ListADT<Integer>)` valida as duas listas, e `checkMap` valida o mapa de hash e o mapa AVL.",
      "**O Javadoc vive na interface.** As classes herdam-no e só acrescentam o que é seu: a complexidade de cada método.",
    ] },
    { t: 'code', title: 'O mesmo código serve qualquer implementação', code: `ListADT<String> zonas = new DynamicArrayList<>();   // ou new LinkedDeque<>()
zonas.add("Polana");
zonas.add("Sommerschield");
Algorithms.sort(zonas);                              // método genérico: funciona com ambas

PriorityQueueADT<Integer> fila = BinaryHeap.minHeap();
MapADT<String, Integer> stock = new ChainedHashMap<>();
SortedMapADT<Integer, String> reservas = AvlTreeMap.natural();
TreeADT<Integer> arvore = AvlTree.natural();         // ou BinarySearchTree.natural()
TrieADT<Integer> pratos = new TrieMap<>();
DisjointSetADT<String> zonasLigadas = new UnionFind<>();
GraphADT<String> mapa = AdjacencyGraph.undirected();` },

    { t: 'h', text: 'Genéricos em 5 minutos: o que precisas para ler o código' },
    { t: 'list', items: [
      "**Classe genérica**: `class DynamicArrayList<E>` declara um parâmetro de tipo que vale para a instância inteira. `E` é substituído em cada utilização: `DynamicArrayList<String>`.",
      "**Método genérico**: `static <T> void swap(ListADT<T> list, int i, int j)` declara o seu próprio parâmetro, antes do tipo de retorno. O compilador infere `T` em cada chamada.",
      "**Tipo limitado**: `<T extends Comparable<? super T>>` só aceita tipos que se sabem comparar. O erro de usar um tipo sem ordem aparece na compilação e não como `ClassCastException` em produção.",
      "**Wildcards e PECS** (*producer extends, consumer super*): de onde só se lê, `Iterable<? extends T>`; quem só consome valores, `Comparator<? super T>`. É o que permite passar um `Comparator<Object>` a um heap de `String`.",
      "**Apagamento de tipos** (*type erasure*): em tempo de execução `E` não existe. Por isso não há `new E[n]` nem `instanceof E`, e as classes sobre arrays guardam um `Object[]` com um cast controlado.",
    ] },
    { t: 'code', title: 'Arrays genéricos: o padrão usado em todo o pacote', code: `private Object[] data = new Object[10];   // "new E[10]" não compila

@SuppressWarnings("unchecked")            // seguro: só add/set escrevem, e ambos exigem um E
private E elementAt(int i) { return (E) data[i]; }` },
    { t: 'callout', tone: 'trap', title: 'O aviso unchecked não é para calar às cegas', text: "`@SuppressWarnings(\"unchecked\")` só é legítimo quando consegues provar que o cast nunca falha, e deve cobrir o menor âmbito possível (um método de uma linha, não a classe). Em todo o pacote aparece cinco vezes, cada uma com o comentário que a justifica." },

    { t: 'h', text: 'A raiz comum: Container' },
    { t: 'p', text: "Todas as estruturas têm tamanho, podem ser esvaziadas e percorridas. `Container<E>` fixa isso e estende `Iterable<E>`, o que dá o ciclo `for (E e : estrutura)` a todas. Tem dois **métodos por omissão**: `isEmpty()` e um `contains` linear, que conjuntos e grafos redefinem com versões O(1)." },
    { t: 'src', ref: 'adt.Container', title: 'Container<E>: interface' },

    { t: 'h', text: 'Lista: ListADT, array dinâmico e lista duplamente ligada' },
    { t: 'p', text: "A lista é uma sequência com acesso por posição. Repara em `removeAt(int)`: o nome evita a armadilha de `java.util.List<Integer>`, em que `remove(1)` remove a posição 1 e não o valor 1. Os métodos que se conseguem escrever à custa dos outros (`addAll`, `getFirst`, `getLast`, `lastIndexOf`, `removeIf`, `subList`) são **métodos por omissão**: a classe recebe-os sem escrever nada e só os redefine quando consegue fazer melhor." },
    { t: 'src', ref: 'adt.ListADT', title: 'ListADT<E>: interface' },
    { t: 'p', text: "Primeira implementação: um array que cresce 1,5 vezes quando enche. O iterador é **fail-fast**: guarda o `modCount` de quando foi criado e lança `ConcurrentModificationException` se a lista mudar a meio do percurso. `removeIf` é redefinido para compactar o array numa só passagem, em O(n), em vez do O(n²) da versão por omissão." },
    { t: 'src', ref: 'adt.DynamicArrayList', title: 'DynamicArrayList<E>: implementação' },
    { t: 'p', text: "Segunda implementação: lista duplamente ligada com duas sentinelas. Implementa **duas interfaces**, `ListADT` e `DequeADT` (apresentada mais abaixo), e todas as inserções e remoções passam por dois métodos privados, `linkBefore` e `unlink`, sem casos especiais." },
    { t: 'src', ref: 'adt.LinkedDeque', title: 'LinkedDeque<E>: implementação' },
    { t: 'complexity', title: 'As duas listas lado a lado', head: ['Operação', 'DynamicArrayList', 'LinkedDeque', 'Nota'], rows: [
      { op: '`get(i)` / `set(i, e)`', avg: 'O(1)', worst: 'O(n)', note: 'a ligada parte do extremo mais próximo: no máximo n/2 passos' },
      { op: '`add(e)` no fim', avg: 'O(1) amortizado', worst: 'O(1)', note: 'o array copia tudo quando redimensiona' },
      { op: '`add(0, e)` / `removeAt(0)`', avg: 'O(n)', worst: 'O(1)', note: 'o array desloca todos os elementos' },
      { op: 'Inserir/remover no meio', avg: 'O(n)', worst: 'O(n)', note: 'array: deslocar; ligada: chegar ao nó' },
      { op: 'Memória por elemento', avg: '1 referência', worst: '1 nó (3 referências + cabeçalho)', note: 'e o array é contíguo: muito melhor para a cache' },
    ] },

    { t: 'h', text: 'Pilha: StackADT e ArrayStack' },
    { t: 'src', ref: 'adt.StackADT', title: 'StackADT<E>: interface' },
    { t: 'p', text: "A implementação é **composição**: a pilha tem uma `DynamicArrayList` e expõe só as três operações LIFO. Herdar da lista (como `java.util.Stack` herda de `Vector`) deixaria qualquer cliente inserir a meio da pilha." },
    { t: 'src', ref: 'adt.ArrayStack', title: 'ArrayStack<E>: implementação' },

    { t: 'h', text: 'Fila: QueueADT e RingQueue' },
    { t: 'src', ref: 'adt.QueueADT', title: 'QueueADT<E>: interface' },
    { t: 'p', text: "Um array simples não serve para uma fila, porque remover do início é O(n). O **array circular** resolve: `head` avança em vez de os elementos recuarem, e os índices dão a volta com `& (capacidade - 1)`, que só funciona porque a capacidade é potência de 2." },
    { t: 'src', ref: 'adt.RingQueue', title: 'RingQueue<E>: implementação' },

    { t: 'h', text: 'Fila de duas pontas: DequeADT' },
    { t: 'p', text: "A implementação é a `LinkedDeque` já mostrada na secção das listas: a mesma classe cumpre os dois contratos." },
    { t: 'src', ref: 'adt.DequeADT', title: 'DequeADT<E>: interface' },

    { t: 'h', text: 'Mapa: MapADT e tabela de hash com encadeamento' },
    { t: 'p', text: "Um mapa é um `Container` de entradas. `Entry<K, V>` é um **record** aninhado e genérico. As consultas recebem `Object`, como em `java.util.Map`; `getOrDefault`, `putIfAbsent`, `computeIfAbsent`, `containsValue`, `putAll`, `keys()` e `values()` são métodos por omissão construídos sobre os quatro abstractos." },
    { t: 'src', ref: 'adt.MapADT', title: 'MapADT<K, V>: interface' },
    { t: 'p', text: "A implementação tem dois parâmetros de tipo e um nó genérico estático. O hash de cada chave fica guardado no nó, para o redimensionamento não voltar a chamar `hashCode()` e para `find` comparar inteiros antes de chamar `equals`. O método `newTable` é genérico e isola o único cast não verificado." },
    { t: 'src', ref: 'adt.ChainedHashMap', title: 'ChainedHashMap<K, V>: implementação' },

    { t: 'h', text: 'Conjunto: SetADT e ChainedHashSet' },
    { t: 'src', ref: 'adt.SetADT', title: 'SetADT<E>: interface' },
    { t: 'p', text: "O conjunto é um mapa em que só as chaves interessam. As operações de conjuntos são **métodos estáticos genéricos** com wildcards: `union` de um `SetADT<Integer>` com um `SetADT<Double>` dá um `SetADT<Number>`." },
    { t: 'src', ref: 'adt.ChainedHashSet', title: 'ChainedHashSet<E>: implementação' },

    { t: 'h', text: 'Fila de prioridade: PriorityQueueADT e heap binário' },
    { t: 'src', ref: 'adt.PriorityQueueADT', title: 'PriorityQueueADT<E>: interface' },
    { t: 'p', text: "O heap recebe a ordem como `Comparator<? super E>`. As fábricas `minHeap()` e `maxHeap()` são métodos genéricos com **tipo limitado**, e `heapify` constrói o heap em O(n). Repara que `siftUp` e `siftDown` não fazem trocas: deslocam os outros elementos e escrevem o elemento em movimento uma única vez." },
    { t: 'src', ref: 'adt.BinaryHeap', title: 'BinaryHeap<E>: implementação' },

    { t: 'h', text: 'Árvore: TreeADT, árvore binária de pesquisa e AVL' },
    { t: 'p', text: "A interface reúne **todos os métodos de uma árvore binária de pesquisa**, em quatro grupos: alteração (`insert`, `remove`, `removeMin`, `removeMax`), pesquisa (`contains`, `min`, `max`, `floor`, `ceiling`, `predecessor`, `successor`), forma (`root`, `height`, `depth`, `leafCount`, `isBalanced`, `lowestCommonAncestor`) e os quatro percursos (`inOrder`, `preOrder`, `postOrder`, `levelOrder`). Junta-se o que vem de `Container`: `size`, `isEmpty`, `clear` e a iteração por ordem crescente." },
    { t: 'src', ref: 'adt.TreeADT', title: 'TreeADT<E>: interface' },
    { t: 'p', text: "A primeira implementação é a árvore simples. Inserção e remoção são recursivas e devolvem a raiz da subárvore; os percursos são todos **iterativos**, com a pilha e a fila do pacote. O método `rebalance` é um **ponto de extensão**: aqui não faz nada." },
    { t: 'src', ref: 'adt.BinarySearchTree', title: 'BinarySearchTree<E>: implementação' },
    { t: 'p', text: "A árvore AVL **herda tudo** da árvore simples e redefine só `rebalance`, com as rotações. É o padrão *template method*: o algoritmo de inserção e remoção vive na superclasse e chama um passo que a subclasse substitui. Com 1000 elementos inseridos por ordem, a árvore simples fica com altura 1000 e a AVL com altura 10 (é um dos testes do laboratório)." },
    { t: 'src', ref: 'adt.AvlTree', title: 'AvlTree<E>: implementação (estende BinarySearchTree)' },
    { t: 'code', title: 'Os quatro percursos sobre a mesma árvore', code: `TreeADT<Integer> t = AvlTree.natural();
for (int v : new int[]{50, 30, 70, 20, 40, 60, 80}) t.insert(v);
//            50
//          /    \
//        30      70
//       /  \    /  \
//     20   40  60   80

t.inOrder();     // [20, 30, 40, 50, 60, 70, 80]  esquerda, nó, direita: ordenado
t.preOrder();    // [50, 30, 20, 40, 70, 60, 80]  nó antes dos descendentes
t.postOrder();   // [20, 40, 30, 60, 80, 70, 50]  nó depois dos descendentes
t.levelOrder();  // [50, 30, 70, 20, 40, 60, 80]  por níveis

t.height();                        // 3
t.leafCount();                     // 4
t.depth(20);                       // 2
t.lowestCommonAncestor(20, 40);    // 30
t.successor(40);                   // 50
t.floor(45);                       // 40` },
    { t: 'complexity', title: 'As duas árvores lado a lado', head: ['Operação', 'BinarySearchTree', 'AvlTree', 'Nota'], rows: [
      { op: '`insert` / `remove` / `contains`', avg: 'O(altura): O(log n) médio, O(n) pior', worst: 'O(log n) garantido', note: 'o pior caso da simples é a entrada já ordenada' },
      { op: '`min` / `max` / `floor` / `successor`', avg: 'O(altura)', worst: 'O(log n)', note: 'código herdado: é o mesmo' },
      { op: '`height()`', avg: 'O(1)', worst: 'O(1)', note: 'a altura está guardada em cada nó' },
      { op: 'Percursos', avg: 'O(n)', worst: 'O(n)', note: 'iterativos; não dependem da pilha da JVM' },
      { op: 'Custo extra por alteração', avg: 'nenhum', worst: 'até O(log n) rotações', note: 'na inserção bastam no máximo duas' },
    ] },

    { t: 'h', text: 'Mapa ordenado: SortedMapADT e árvore AVL' },
    { t: 'p', text: "Uma interface pode **estender outra**: `SortedMapADT` é um `MapADT` com perguntas de ordem. Tudo o que aceita um `MapADT` aceita um mapa ordenado." },
    { t: 'src', ref: 'adt.SortedMapADT', title: 'SortedMapADT<K, V>: interface' },
    { t: 'p', text: "A árvore AVL garante O(log n) no pior caso. Inserção e remoção são recursivas e cada chamada devolve a (nova) raiz da subárvore, já reequilibrada por `rebalance`. O iterador faz o percurso em ordem com uma `ArrayStack` explícita: as estruturas do pacote usam-se umas às outras." },
    { t: 'src', ref: 'adt.AvlTreeMap', title: 'AvlTreeMap<K, V>: implementação' },
    { t: 'complexity', title: 'Os dois mapas lado a lado', head: ['Operação', 'ChainedHashMap', 'AvlTreeMap', 'Nota'], rows: [
      { op: '`put` / `get` / `remove`', avg: 'O(1) médio, O(n) pior', worst: 'O(log n) garantido', note: 'o hash depende de um bom `hashCode`' },
      { op: 'Iteração', avg: 'ordem não especificada', worst: 'por ordem de chave', note: '' },
      { op: '`firstKey` / `floorKey` / `ceilingKey`', avg: 'não existe', worst: 'O(log n)', note: 'o motivo para escolher a árvore' },
      { op: 'Exigência sobre as chaves', avg: '`equals` + `hashCode`', worst: '`Comparator` ou `Comparable`', note: '' },
    ] },

    { t: 'h', text: 'Trie: TrieADT e TrieMap' },
    { t: 'p', text: "A trie é genérica no **valor**: as chaves são sempre texto. Além das operações de mapa (`put`, `get`, `containsKey`, `remove`), tem as que justificam a estrutura: `startsWith`, `keysWithPrefix`, `countWithPrefix` e `longestPrefixOf`." },
    { t: 'src', ref: 'adt.TrieADT', title: 'TrieADT<V>: interface' },
    { t: 'p', text: "Cada nó guarda os filhos num `AvlTreeMap<Character, Node<V>>`, o que dá as chaves por ordem alfabética sem ordenar no fim, e um contador de chaves que passam por ele, o que torna `countWithPrefix` O(L) e deixa `remove` cortar os ramos que ficam vazios." },
    { t: 'src', ref: 'adt.TrieMap', title: 'TrieMap<V>: implementação' },

    { t: 'h', text: 'Conjuntos disjuntos: DisjointSetADT e UnionFind' },
    { t: 'src', ref: 'adt.DisjointSetADT', title: 'DisjointSetADT<E>: interface' },
    { t: 'p', text: "A versão clássica trabalha com inteiros de 0 a n−1 num `int[]`. Esta guarda os pais num mapa e aceita elementos de **qualquer tipo**: zonas, restaurantes, coordenadas. Usa união por tamanho, o que dá `setSize` de graça." },
    { t: 'src', ref: 'adt.UnionFind', title: 'UnionFind<E>: implementação' },

    { t: 'h', text: 'Grafo: GraphADT e listas de adjacência' },
    { t: 'p', text: "O grafo é genérico no tipo do vértice: `GraphADT<String>`, `GraphADT<Integer>` ou `GraphADT<Restaurante>`. Os algoritmos são **métodos por omissão da interface**, escritos sobre `neighbors` e `weight` com as estruturas deste pacote: `bfs` (fila), `dfs` (pilha), `shortestPath` e `distance` (Dijkstra com o heap binário), `topologicalOrder` (Kahn), `hasCycle`, `componentCount` (union-find), `hasPath` e `degree`. Qualquer representação futura (por exemplo, matriz de adjacência) herda-os sem escrever uma linha. Dijkstra e Kahn estão em **métodos privados de interface**, partilhados pelos métodos públicos." },
    { t: 'src', ref: 'adt.GraphADT', title: 'GraphADT<V>: interface' },
    { t: 'p', text: "A implementação é um mapa de mapas, `vértice → (vizinho → peso)`, e usa **fábricas estáticas genéricas** (`directed()`, `undirected()`) em vez de um construtor com um `boolean` que ninguém saberia ler na chamada." },
    { t: 'src', ref: 'adt.AdjacencyGraph', title: 'AdjacencyGraph<V>: implementação' },

    { t: 'h', text: 'Métodos genéricos: a classe Algorithms' },
    { t: 'p', text: "Aqui o parâmetro de tipo pertence a cada método. Todos recebem interfaces, pelo que funcionam com qualquer implementação: `sort` ordena tanto uma `DynamicArrayList` como uma `LinkedDeque`." },
    { t: 'src', ref: 'adt.Algorithms', title: 'Algorithms: métodos genéricos' },
    { t: 'code', title: 'O que os wildcards permitem', code: `ListADT<Integer> ints = DynamicArrayList.of(3, 1, 2);
ListADT<Number> nums = new DynamicArrayList<>();
nums.addAll(ints);                                  // Iterable<? extends Number> aceita ListADT<Integer>

Comparator<Object> porHash = Comparator.comparingInt(Object::hashCode);
var heap = new BinaryHeap<String>(porHash);         // Comparator<? super String> aceita Comparator<Object>

ListADT<String> textos = Algorithms.map(ints, i -> "n" + i);   // <T, R>: Integer → String
int maior = Algorithms.max(ints);                               // T extends Comparable<? super T>` },

    { t: 'h', text: 'Mapa das estruturas' },
    { t: 'complexity', title: 'Interface → implementação → módulo onde a teoria é tratada', head: ['Interface', 'Implementação', 'Operações centrais', 'Teoria'], rows: [
      { op: '`ListADT<E>`', avg: '`DynamicArrayList`', worst: '`get` O(1), `add` O(1)*', note: 'módulo de arrays' },
      { op: '`ListADT<E>` + `DequeADT<E>`', avg: '`LinkedDeque`', worst: 'extremos O(1)', note: 'módulo de listas ligadas' },
      { op: '`StackADT<E>`', avg: '`ArrayStack`', worst: '`push`/`pop` O(1)*', note: 'módulo de pilhas e filas' },
      { op: '`QueueADT<E>`', avg: '`RingQueue`', worst: '`enqueue` O(1)*, `dequeue` O(1)', note: 'módulo de pilhas e filas' },
      { op: '`MapADT<K, V>`', avg: '`ChainedHashMap`', worst: 'O(1) médio', note: 'módulo de tabelas de hash' },
      { op: '`SetADT<E>`', avg: '`ChainedHashSet`', worst: 'O(1) médio', note: 'módulo de tabelas de hash' },
      { op: '`PriorityQueueADT<E>`', avg: '`BinaryHeap`', worst: '`offer`/`poll` O(log n)', note: 'módulo de heaps' },
      { op: '`TreeADT<E>`', avg: '`BinarySearchTree`, `AvlTree`', worst: 'O(altura) / O(log n)', note: 'módulo de árvores' },
      { op: '`SortedMapADT<K, V>`', avg: '`AvlTreeMap`', worst: 'O(log n) garantido', note: 'módulo de árvores' },
      { op: '`TrieADT<V>`', avg: '`TrieMap`', worst: 'O(L) por chave', note: 'módulo de trie' },
      { op: '`DisjointSetADT<E>`', avg: '`UnionFind`', worst: 'O(α(n)) amortizado', note: 'módulo de union-find' },
      { op: '`GraphADT<V>`', avg: '`AdjacencyGraph`', worst: 'BFS/DFS O(V + E), Dijkstra O((V + E) log V)', note: 'módulos de grafos e de caminhos' },
    ] },
    { t: 'p', text: "(* amortizado.)" },
    { t: 'callout', tone: 'tip', title: 'Em produção, usa o JDK', text: "Esta biblioteca existe para aprender: é pequena o suficiente para se ler de uma ponta à outra. Em código real usa `ArrayList`, `ArrayDeque`, `HashMap`, `TreeMap` e `PriorityQueue`: têm anos de optimização e de testes, e toda a gente as conhece. O valor de as ter escrito é saberes o que cada chamada custa." },

    { t: 'usecase', title: 'Trocar a implementação sem tocar no serviço', context: 'No Pede Aqui, o serviço de despacho guarda os pedidos pendentes de cada zona e entrega sempre o mais antigo ao próximo estafeta livre. Foi escrito contra `QueueADT<Pedido>`.', problem: 'Os clientes premium passam a ter prioridade. A ordem deixa de ser só a de chegada.', solution: 'Como o serviço depende de uma interface, a mudança fica contida: o despacho passa a receber um `PriorityQueueADT<Pedido>` construído com `new BinaryHeap<>(Comparator.comparing(Pedido::premium).reversed().thenComparing(Pedido::criadoEm))`. O resto do serviço e os seus testes continuam a compilar; só mudam as três chamadas `enqueue`/`dequeue`/`front`.', rejected: ['Manter a fila e ordená-la a cada inserção: O(n log n) por pedido em vez de O(log n).', 'Duas filas (premium e normal): funciona para dois níveis, mas cada nível novo de prioridade obriga a alterar o serviço.', 'Depender directamente da classe `RingQueue` no serviço: a troca teria obrigado a alterar todas as assinaturas que a mencionam.'], result: 'A regra de prioridade ficou num comparador, num único sítio, e pode ser testada isoladamente.' },

    { t: 'interview', level: 'Médio', title: 'Pilha genérica com mínimo em O(1)', statement: 'Desenha uma pilha genérica que, além de `push`, `pop` e `peek`, responda a `min()` em O(1). Tem de funcionar com qualquer tipo que tenha uma ordem.', steps: [
      { title: 'Começar pelo contrato', text: "Antes de qualquer campo, a interface: é um `StackADT<E>` com mais uma operação. Estender a interface existente garante que tudo o que aceita uma pilha aceita esta.", code: `public interface MinStackADT<E> extends StackADT<E> {
    /** @return o menor elemento actualmente na pilha
     *  @throws NoSuchElementException se a pilha estiver vazia */
    E min();
}` },
      { title: 'Como exprimir «tem uma ordem»', text: "Duas opções: limitar o tipo (`E extends Comparable<? super E>`) ou receber um `Comparator<? super E>`. O comparador é mais flexível: serve tipos sem ordem natural e permite ordens diferentes para o mesmo tipo. Uma fábrica estática cobre o caso da ordem natural." },
      { title: 'A ideia: uma segunda pilha de mínimos', text: "Percorrer a pilha em cada `min()` seria O(n). Guarda-se uma pilha paralela em que o topo é sempre o mínimo dos elementos actuais. No `push`, empilha-se o novo valor se for **menor ou igual** ao mínimo actual; no `pop`, desempilha-se dos mínimos quando o valor que sai é o mínimo." },
      { title: 'Implementação por composição', text: "Duas `ArrayStack` e nenhum cast. O «menor ou igual» é essencial: com «menor» estrito, empilhar duas vezes o mesmo mínimo e retirar um deles perderia o mínimo.", code: `public final class MinStack<E> implements MinStackADT<E> {
    private final StackADT<E> items = new ArrayStack<>(), mins = new ArrayStack<>();
    private final Comparator<? super E> cmp;

    public MinStack(Comparator<? super E> cmp) { this.cmp = cmp; }

    public static <T extends Comparable<? super T>> MinStack<T> natural() {
        return new MinStack<>(Comparator.<T>naturalOrder());
    }

    @Override public void push(E e) {
        items.push(e);
        if (mins.isEmpty() || cmp.compare(e, mins.peek()) <= 0) mins.push(e);
    }
    @Override public E pop() {
        E e = items.pop();
        if (cmp.compare(e, mins.peek()) == 0) mins.pop();
        return e;
    }
    @Override public E peek() { return items.peek(); }
    @Override public E min() { return mins.peek(); }
    @Override public int size() { return items.size(); }
    @Override public void clear() { items.clear(); mins.clear(); }
    @Override public Iterator<E> iterator() { return items.iterator(); }
}` },
    ], complexity: 'Todas as operações em O(1) (amortizado no `push`). Espaço O(n) no pior caso para a pilha de mínimos (entrada decrescente).', followups: ['E se dois elementos distintos forem iguais segundo o comparador? (a pilha de mínimos continua correcta, porque só usa `compare`; `min()` devolve o que entrou por último entre os empatados)', 'Como reduzir a memória quando há muitos mínimos repetidos? (guardar pares valor/contagem na pilha de mínimos)', 'E uma fila com `min()` em O(1) amortizado? (duas destas pilhas, ou um deque monótono)'] },

    { t: 'quiz', questions: [
      { q: 'Porque é que `DynamicArrayList<E>` guarda um `Object[]` e não um `E[]`?', options: ['Porque `Object[]` é mais rápido', 'Porque o tipo `E` é apagado em tempo de execução e `new E[n]` não compila', 'Porque arrays não podem guardar referências', 'Por compatibilidade com Java 1.4'], answer: 1, why: 'Criar um array exige conhecer o tipo do elemento em tempo de execução, e com o apagamento de tipos essa informação não existe. Guarda-se `Object[]` e isola-se o cast num método privado.' },
      { q: 'Que assinatura permite passar um `Comparator<Object>` a um heap de `String`?', options: ['`Comparator<E>`', '`Comparator<? extends E>`', '`Comparator<? super E>`', '`Comparator<?>`'], answer: 2, why: 'O comparador consome elementos: um que sabe comparar `Object` sabe comparar `String`. Consumidor, logo `super` (PECS).' },
      { q: 'Porque é que `ArrayStack` contém uma `DynamicArrayList` em vez de a estender?', options: ['Herança é mais lenta', 'Para não expor operações de lista que quebrariam a disciplina LIFO', 'Porque classes `final` não podem ser usadas como campos', 'Para poupar memória'], answer: 1, why: 'Com herança, a pilha teria `add(int, E)` e `removeAt`. Com composição, expõe apenas `push`, `pop` e `peek`.' },
      { q: 'Em `static <T extends Comparable<? super T>> T max(Iterable<? extends T> items)`, o que garante o limite de `T`?', options: ['Que `T` é um número', 'Que os elementos se sabem comparar entre si, verificado na compilação', 'Que a colecção não está vazia', 'Que `T` é imutável'], answer: 1, why: 'Sem o limite, a chamada com um tipo sem ordem natural só falharia em execução. O `? super T` aceita tipos cuja ordem foi definida numa superclasse.' },
      { q: 'A BFS está escrita como método por omissão em `GraphADT`. Qual é a vantagem?', options: ['Fica mais rápida', 'Qualquer implementação da interface herda-a, bastando fornecer `neighbors`', 'Evita o uso de uma fila', 'Torna o grafo imutável'], answer: 1, why: 'O algoritmo depende só do contrato. Uma representação nova (por exemplo, matriz de adjacência) fica com BFS e DFS sem código adicional.' },
      { q: '`AvlTree<E>` estende `BinarySearchTree<E>` e redefine um único método. Qual, e porquê só esse?', options: ['`insert`, porque a inserção AVL é diferente', '`rebalance`, porque a pesquisa, os percursos e a descida da inserção são iguais; só muda o que se faz a cada nó no regresso', '`contains`, porque a pesquisa é mais rápida', '`height`, porque a AVL calcula a altura de outra forma'], answer: 1, why: 'A superclasse chama `rebalance` em cada nó do caminho alterado. A árvore simples devolve o nó tal como está; a AVL aplica rotações. Tudo o resto é herdado.' },
      { q: 'Que percurso de uma árvore binária de pesquisa devolve os elementos por ordem crescente?', options: ['Pré-ordem', 'Em ordem', 'Pós-ordem', 'Por níveis'], answer: 1, why: 'Esquerda, nó, direita: tudo o que é menor sai antes do nó e tudo o que é maior sai depois. A pré-ordem serve para reconstruir a forma da árvore.' },
      { q: 'Porque é que a lista usa `removeAt(int)` em vez de `remove(int)`?', options: ['Por convenção de nomes do Java 25', 'Para não colidir com `remove(Object)` numa lista de inteiros, onde `remove(1)` seria ambíguo para quem lê', 'Porque `remove` é palavra reservada', 'Porque devolve `void`'], answer: 1, why: 'Em `java.util.List<Integer>`, `remove(1)` remove a posição 1 e `remove((Integer) 1)` remove o valor 1: uma fonte clássica de bugs.' },
    ] },
    { t: 'sources', items: [
      { label: 'The Java Tutorials: Generics (Oracle)', url: 'https://docs.oracle.com/javase/tutorial/java/generics/index.html' },
      { label: 'Java Language Specification (SE 25), cap. 4.6: Type Erasure', url: 'https://docs.oracle.com/javase/specs/jls/se25/html/jls-4.html#jls-4.6' },
      { label: 'Bloch, Effective Java (3.ª ed.), cap. 5: Generics', url: 'https://www.oreilly.com/library/view/effective-java-3rd/9780134686097/' },
      { label: 'How to Write Doc Comments for the Javadoc Tool (Oracle)', url: 'https://www.oracle.com/technical-resources/articles/java/javadoc-tool.html' },
      { label: 'Java SE 25 API: java.util (Collections Framework)', url: 'https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/package-summary.html' },
      { label: 'Sedgewick & Wayne, Algorithms 4th ed. (algs4)', url: 'https://algs4.cs.princeton.edu/' },
    ] },
  ],
}
