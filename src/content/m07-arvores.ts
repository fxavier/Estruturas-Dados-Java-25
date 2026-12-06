import type { Module } from '../types'
export const m07: Module = {
  id: 'arvores', part: 'Parte 3 · Árvores', title: 'Árvores binárias de pesquisa, AVL e vermelho-preta', icon: '🌳', minutes: 65,
  summary: 'BST, degeneração, rotações AVL, TreeMap/TreeSet, percursos e problemas clássicos.',
  blocks: [
    { t: 'p', text: "Uma **BST** guarda em cada nó uma chave com todas as chaves da subárvore esquerda menores e todas as da direita maiores. Pesquisa, inserção e remoção custam O(altura). Com chaves aleatórias a altura é O(log n); com chaves por ordem crescente degenera numa lista (O(n)). Daí as árvores **auto-equilibradas**, que impõem uma invariante de altura e a restabelecem com rotações." },
    { t: 'viz', title: 'BST simples contra AVL com as mesmas chaves', caption: 'Repara na altura: a BST degenera numa linha; o AVL roda para manter fb em {-1, 0, +1}.', variants: [{ label: 'BST (sem equilíbrio)', kind: 'bst' }, { label: 'AVL (com rotações)', kind: 'avl' }] },
    { t: 'h', text: 'AVL: a invariante e as rotações' },
    { t: 'p', text: "Em cada nó, `|altura(esq) − altura(dir)| ≤ 1`. Após inserir, sobe-se do novo nó à raiz actualizando alturas; no primeiro nó desequilibrado aplica-se uma de quatro situações: esquerda-esquerda (rotação à direita), direita-direita (à esquerda), esquerda-direita e direita-esquerda (rotação dupla). Numa inserção basta **uma** correcção (simples ou dupla); numa remoção podem ser necessárias até O(log n)." },
    { t: 'src', ref: 'AvlTree.rotate', title: 'Rotações: actualizar alturas de baixo para cima' },
    { t: 'src', ref: 'AvlTree.insert', title: 'Inserção AVL recursiva' },
    { t: 'callout', tone: 'info', title: 'AVL contra vermelho-preta', text: "AVL é mais rigorosa (altura ≤ ~1,44·log₂ n), logo pesquisas ligeiramente mais rápidas; a vermelho-preta (altura ≤ 2·log₂ n) faz menos rotações em inserções/remoções. O `TreeMap`/`TreeSet` do JDK usa vermelho-preta. Para ordem em disco ou em páginas, B-tree (módulo 17)." },
    { t: 'complexity', rows: [
      { op: 'Pesquisa / inserção / remoção (equilibrada)', avg: 'O(log n)', worst: 'O(log n)' },
      { op: 'BST sem equilíbrio', avg: 'O(log n)', worst: 'O(n)', note: 'entrada ordenada degenera' },
      { op: 'Percurso em ordem', avg: 'O(n)', worst: 'O(n)', note: 'devolve as chaves ordenadas' },
      { op: '`TreeMap.floorKey/ceilingKey/subMap`', avg: 'O(log n)', worst: 'O(log n)', note: 'consultas por intervalo' },
    ] },
    { t: 'h', text: 'Percursos' },
    { t: 'list', items: [
      "**Em ordem** (esq, nó, dir): numa BST dá as chaves por ordem crescente.",
      "**Pré-ordem** (nó, esq, dir): serialização, cópia da árvore.",
      "**Pós-ordem** (esq, dir, nó): cálculo de alturas, libertação de recursos.",
      "**Por níveis** (BFS com fila): distância à raiz, vista lateral.",
    ] },
    { t: 'src', ref: 'BstProblems.levelOrder', title: 'Percurso por níveis (BFS)' },
    { t: 'callout', tone: 'trap', title: 'Recursão profunda', text: "Uma árvore degenerada com 10^5 nós rebenta a pilha de chamadas (`StackOverflowError`) num percurso recursivo. Em árvores equilibradas a altura é pequena; em árvores arbitrárias (grafos tratados como árvores) usa pilha explícita." },
    { t: 'code', title: 'Percurso em ordem iterativo: a pilha explícita substitui a recursão', code: `static List<Integer> inorder(TreeNode root) {
    List<Integer> out = new ArrayList<>();
    Deque<TreeNode> stack = new ArrayDeque<>();
    TreeNode cur = root;
    while (cur != null || !stack.isEmpty()) {
        while (cur != null) { stack.push(cur); cur = cur.left; }   // desce tudo à esquerda
        cur = stack.pop();                                          // nó mais à esquerda por visitar
        out.add(cur.val);
        cur = cur.right;                                            // depois, a subárvore direita
    }
    return out;
}` },
    { t: 'p', text: "A pilha guarda exactamente os antepassados cuja subárvore esquerda está a ser visitada: no máximo `h` nós. O mesmo esqueleto serve para um **iterador de BST** (`next()` em O(1) amortizado, O(h) de memória) e para parar cedo, como no exercício do k-ésimo menor mais abaixo." },
    { t: 'h', text: 'Remoção numa BST: os três casos' },
    { t: 'list', items: [
      "**Folha**: remove-se e pronto.",
      "**Um filho**: o filho sobe e ocupa o lugar do nó.",
      "**Dois filhos**: não se pode simplesmente tirar o nó. Substitui-se a chave pelo **sucessor em ordem** (o mínimo da subárvore direita, que por ser mínimo não tem filho esquerdo) e remove-se esse sucessor, que cai num dos dois casos anteriores. O antecessor (máximo da esquerda) serve igualmente.",
    ] },
    { t: 'code', title: 'delete recursivo numa BST sem equilíbrio', code: `static Node delete(Node n, int key) {
    if (n == null) return null;
    if (key < n.key)      n.left = delete(n.left, key);
    else if (key > n.key) n.right = delete(n.right, key);
    else {
        if (n.left == null) return n.right;          // folha ou só filho direito
        if (n.right == null) return n.left;          // só filho esquerdo
        Node s = n.right;                            // sucessor: mínimo da subárvore direita
        while (s.left != null) s = s.left;
        n.key = s.key;
        n.right = delete(n.right, s.key);
    }
    return n;                                        // num AVL: actualizar a altura e reequilibrar aqui
}` },
    { t: 'p', text: "Numa árvore equilibrada, a remoção segue o mesmo esquema e reequilibra no regresso da recursão. No AVL, ao contrário da inserção, corrigir um nó pode encurtar a subárvore e desequilibrar o pai: as rotações podem propagar-se até à raiz, O(log n) no pior caso." },
    { t: 'h', text: 'Porque a altura de um AVL é O(log n)' },
    { t: 'p', text: "Pergunta ao contrário: qual o **mínimo** de nós `N(h)` de um AVL com altura `h`? A árvore mais esparsa tem uma raiz, uma subárvore de altura `h−1` e outra de altura `h−2` (a diferença máxima permitida): `N(h) = N(h−1) + N(h−2) + 1`. É a recorrência de Fibonacci com um +1, por isso `N(h)` cresce como φ^h, com φ ≈ 1,618. Invertendo, `h ≤ log_φ(n) ≈ 1,44·log₂ n`. Um AVL com 1 milhão de chaves tem altura inferior a 30; uma BST degenerada teria 1 milhão." },
    { t: 'h', text: 'Vermelho-preta: as regras e o que garantem' },
    { t: 'list', items: [
      "Cada nó é vermelho ou preto; a raiz é preta; as folhas nulas contam como pretas.",
      "Um nó vermelho **não tem filhos vermelhos** (não há dois vermelhos seguidos num caminho).",
      "Todos os caminhos de um nó até às folhas nulas abaixo dele têm o **mesmo número de nós pretos**.",
    ] },
    { t: 'p', text: "Das duas últimas regras sai o limite: o caminho mais curto possível é todo preto, o mais longo alterna preto e vermelho, logo nenhum caminho tem mais do dobro do comprimento de outro e a altura é no máximo `2·log₂(n + 1)`. A manutenção faz-se com recolorações (baratas, só mudam um bit) e rotações: no máximo **2 rotações por inserção e 3 por remoção**, contra as O(log n) possíveis numa remoção AVL. Uma vermelho-preta é uma representação binária de uma árvore 2-3-4, o que a liga directamente às B-trees do módulo de skip list, B-tree e LSM." },
    { t: 'h', text: 'TreeMap como índice ordenado' },
    { t: 'list', items: [
      "**Vizinhos**: `floorKey` (≤), `ceilingKey` (≥), `lowerKey` (<), `higherKey` (>), e as versões `…Entry`. Todas O(log n).",
      "**Extremos**: `firstEntry`, `lastEntry`, `pollFirstEntry`, `pollLastEntry`: um `TreeMap` serve de fila de prioridade com as duas pontas e com remoção de qualquer chave em O(log n).",
      "**Intervalos**: `headMap`, `tailMap` e `subMap` devolvem **vistas** ligadas ao mapa original (alterar uma altera o outro). Criar a vista é barato; percorrer `k` entradas custa O(log n + k).",
      "**Ordem inversa**: `descendingMap()` e `descendingKeySet()`, também vistas.",
      "Com threads: `ConcurrentSkipListMap` oferece a mesma API de navegação sem lock global.",
    ] },
    { t: 'code', title: 'Reservar um intervalo só se não houver sobreposição', code: `final class Calendar {
    private final TreeMap<Integer, Integer> bookings = new TreeMap<>();   // início -> fim, [início, fim)

    boolean book(int start, int end) {
        var prev = bookings.floorEntry(start);      // reserva que começa em start ou antes
        var next = bookings.ceilingEntry(start);    // primeira que começa em start ou depois
        if (prev != null && prev.getValue() > start) return false;   // a anterior ainda não acabou
        if (next != null && next.getKey() < end) return false;       // a seguinte começa antes do fim
        bookings.put(start, end);
        return true;
    }
}` },
    { t: 'callout', tone: 'trap', title: 'TreeMap usa compareTo, não equals', text: "Num `TreeMap`/`TreeSet`, duas chaves são «a mesma» quando `compare` devolve 0; `equals` e `hashCode` nem são chamados. Consequências: (1) um comparador que só olha para um campo (`comparing(Restaurante::rating)`) faz desaparecer elementos com o mesmo valor nesse campo, tratados como duplicados; acrescenta um desempate (`thenComparing(Restaurante::id)`). (2) `new BigDecimal(\"2.0\")` e `new BigDecimal(\"2.00\")` são iguais para `compareTo` e diferentes para `equals`: um `TreeSet` guarda um, um `HashSet` guarda os dois." },
    { t: 'callout', tone: 'info', title: 'Quando não usar uma árvore equilibrada', text: "Só pesquisa por chave exacta: `HashMap`, O(1). Dados que não mudam: array ordenado e pesquisa binária, com menos memória e melhor localidade. Só precisas do mínimo ou do máximo: heap. Dados em disco: B-tree, que troca altura por nós largos para minimizar leituras de página. A árvore equilibrada em memória justifica-se quando precisas de **ordem e alterações** ao mesmo tempo." },
    { t: 'usecase', title: 'Preços e janelas de tempo com TreeMap', context: 'O Pede Aqui precisa de, dado um preço máximo, listar o restaurante mais caro abaixo desse valor; e de encontrar a janela de entrega livre mais próxima de uma hora pedida.', problem: 'Varrer todos os itens por pedido é O(n); um `HashMap` não suporta consultas por vizinhança.', solution: '`TreeMap<Integer, Restaurante>` com `floorEntry(preçoMax)` em O(log n). Para janelas: `TreeMap<Instant, Reserva>` e `floorEntry/ceilingEntry` para encontrar vizinhos e verificar sobreposição.', rejected: ['Array ordenado + pesquisa binária: óptimo para dados estáticos; inserir é O(n).', 'Base de dados com índice B-tree: é a solução para persistência; em memória, TreeMap evita a viagem à rede.'] },
    { t: 'interview', level: 'Médio', title: 'Validar uma BST', statement: 'Dada a raiz de uma árvore binária, diz se é uma BST válida.', steps: [
      { title: 'A tentação errada', text: "Verificar apenas `esq.val < nó.val < dir.val` em cada nó. Falha: uma árvore com raiz 5, filho esquerdo 3 e neto direito desse filho 6 passa em todos os nós, mas 6 > 5 está na subárvore esquerda." },
      { title: 'A invariante correcta', text: "Cada nó tem de estar dentro de um intervalo aberto `(lo, hi)` herdado dos antepassados. Ao descer para a esquerda, `hi = nó.val`; para a direita, `lo = nó.val`." },
      { title: 'Limites e tipos', text: "Usar `long` nos limites iniciais evita falhar quando o nó contém `Integer.MIN_VALUE` ou `MAX_VALUE`. Duplicados: o enunciado diz se são permitidos; aqui estritamente menor/maior." },
      { title: 'Código', text: 'Recursão com limites.', ref: 'BstProblems.isValidBst' },
      { title: 'Alternativa', text: "Percurso em ordem tem de produzir uma sequência estritamente crescente: guardar o valor anterior. Mesmo custo, outra forma de pensar." },
    ], complexity: 'O(n) tempo, O(h) espaço (altura da árvore).', followups: ['Versão iterativa? (pilha explícita no percurso em ordem)', 'Como serializar e reconstruir uma BST? (pré-ordem com limites)'] },
    { t: 'interview', level: 'Médio', title: 'Ancestral comum mais baixo (LCA)', statement: 'Dados dois nós `p` e `q` numa árvore binária, devolve o ancestral comum mais baixo.', steps: [
      { title: 'Definir bem', text: "O LCA é o nó mais fundo que tem `p` e `q` na sua subárvore (um nó conta como descendente de si próprio)." },
      { title: 'Ideia recursiva', text: "Se a raiz é `p` ou `q`, devolve-a. Procura em ambos os lados. Se ambos devolvem não-nulo, `p` e `q` estão em lados diferentes: a raiz actual é o LCA. Se só um devolve não-nulo, esse é o resultado (ou o LCA ou o único nó encontrado)." },
      { title: 'Código', text: 'Uma passagem pós-ordem.', ref: 'BstProblems.lca' },
      { title: 'E numa BST?', text: "Com a ordem, não é preciso procurar nos dois lados: se ambos < nó, vai à esquerda; se ambos > nó, vai à direita; senão o nó é o LCA. O(h) tempo, O(1) espaço iterativo." },
    ], complexity: 'O(n) tempo, O(h) espaço (árvore genérica); O(h) tempo numa BST.', followups: ['E se p ou q puderem não existir na árvore?', 'Muitas consultas sobre a mesma árvore? (binary lifting ou Euler tour + RMQ)'] },
    { t: 'interview', level: 'Médio', title: 'K-ésimo menor elemento numa BST', statement: 'Dada a raiz de uma BST e `k` (1-indexado), devolve a k-ésima menor chave.', steps: [
      { title: 'Usar a propriedade que a estrutura já dá', text: "O percurso em ordem de uma BST visita as chaves por ordem crescente. O k-ésimo nó visitado é a resposta: não é preciso ordenar nem guardar tudo." },
      { title: 'Parar cedo', text: "A versão recursiva que enche uma lista é O(n) sempre. Com a pilha explícita pára-se no k-ésimo `pop`: desce-se até ao mínimo (O(h)) e visitam-se k nós.", code: `static int kthSmallest(TreeNode root, int k) {
    Deque<TreeNode> stack = new ArrayDeque<>();
    TreeNode cur = root;
    while (cur != null || !stack.isEmpty()) {
        while (cur != null) { stack.push(cur); cur = cur.left; }
        cur = stack.pop();
        if (--k == 0) return cur.val;            // k-ésimo nó em ordem
        cur = cur.right;
    }
    throw new IllegalArgumentException("k maior que o número de nós");
}` },
      { title: 'Casos limite', text: "`k` fora de `1..n` (aqui lança excepção; confirmar com o entrevistador o que se espera). Árvore degenerada: a pilha chega a O(n), mas sem risco de `StackOverflowError` porque vive no heap." },
      { title: 'Se a pergunta se repetir muitas vezes', text: "Guardar em cada nó o **tamanho da sua subárvore**. Com `L` = tamanho da esquerda: se `k ≤ L` vai à esquerda; se `k = L + 1` é o nó; senão vai à direita com `k − L − 1`. O(h) por consulta, e os tamanhos mantêm-se nas inserções, remoções e rotações. É uma **árvore de estatísticas de ordem**; o `TreeMap` do JDK não a expõe." },
    ], complexity: 'O(h + k) tempo, O(h) espaço. Com tamanhos de subárvore: O(h) por consulta.', followups: ['E o rank de uma chave (quantas são menores)? (a mesma árvore aumentada, somando os tamanhos das subárvores esquerdas ao descer)', 'Como dar o top do leaderboard por posição? (árvore de estatísticas de ordem ou skip list com larguras; ver o módulo de design de sistemas)'] },
    { t: 'quiz', questions: [
      { q: 'Inserir 1,2,3,4,5 por esta ordem numa BST simples produz altura…', options: ['3', '5 (uma lista)', '2', 'log 5'], answer: 1, why: 'Cada chave nova é maior que todas e vai sempre para a direita.' },
      { q: 'Qual a vantagem da vermelho-preta sobre a AVL na prática?', options: ['Altura menor', 'Menos rotações em inserções e remoções', 'Não precisa de comparações', 'Ocupa menos memória por nó que qualquer BST'], answer: 1, why: 'Equilíbrio mais relaxado (≤ 2·log n) custa menos a manter; por isso `TreeMap` a usa.' },
      { q: 'Ao remover de uma BST um nó com dois filhos, o que se faz?', options: ['Remove-se o nó e liga-se o pai ao filho esquerdo', 'Substitui-se a chave pelo sucessor em ordem (mínimo da subárvore direita) e remove-se esse sucessor', 'Reconstrói-se a árvore', 'Roda-se sempre à esquerda'], answer: 1, why: 'O sucessor não tem filho esquerdo, por isso a sua remoção cai no caso de zero ou um filho. A propriedade de BST mantém-se.' },
      { q: 'Um `TreeSet<Restaurante>` criado com `Comparator.comparingDouble(Restaurante::rating)` recebe dois restaurantes diferentes com rating 4,5. O que acontece?', options: ['Ficam os dois', 'Fica só o primeiro: `compare` devolve 0 e o segundo é tratado como duplicado', 'Lança excepção', 'Ficam os dois, por ordem de inserção'], answer: 1, why: 'A árvore decide igualdade pelo comparador, não por `equals`. Acrescenta um desempate único, como `thenComparing(Restaurante::id)`.' },
    ] },
    { t: 'sources', items: [
      { label: 'Java SE 25: NavigableMap', url: 'https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/NavigableMap.html' },
      { label: 'OpenJDK: TreeMap.java (source)', url: 'https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/util/TreeMap.java' },
      { label: 'Sedgewick & Wayne, 3.2 Binary Search Trees (remoção de Hibbard)', url: 'https://algs4.cs.princeton.edu/32bst/' },
      { label: 'Java SE 25: TreeMap', url: 'https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/TreeMap.html' },
      { label: 'Adelson-Velsky & Landis (1962), árvore AVL', url: 'https://en.wikipedia.org/wiki/AVL_tree' },
      { label: 'Sedgewick & Wayne, 3.3 Balanced Search Trees', url: 'https://algs4.cs.princeton.edu/33balanced/' },
      { label: 'CLRS, Cap. 12-13 (BST e red-black)', url: 'https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/' },
    ] },
  ],
}
