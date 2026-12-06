import type { Module } from '../types'
export const m29: Module = {
  id: 'sparse-deque', part: 'Parte 5 · Estruturas avançadas', title: 'Sparse Table e deque monótono', icon: '📐', minutes: 45,
  summary: 'Mínimo de intervalo em O(1) em dados estáticos e máximo de janela deslizante em O(n).',
  blocks: [
    { t: 'p', text: "No módulo de range queries viste Fenwick e árvore de segmentos (com actualizações, O(log n)). Se os dados **não mudam**, há estruturas mais rápidas." },
    { t: 'h', text: 'Sparse Table' },
    { t: 'p', text: "Pré-calcula o mínimo de todos os blocos de tamanho `2^j`. Uma consulta usa **dois blocos que se sobrepõem** e cobrem o intervalo: como `min` é idempotente, a sobreposição não faz mal (para somas não serviria)." },
    { t: 'src', ref: 'RangeMin.sparseTable', title: 'Sparse Table (RMQ estático)' },
    { t: 'h', text: 'Deque monótono' },
    { t: 'p', text: "Para o máximo de cada janela de tamanho `k`: manter no deque os índices por ordem de valor decrescente. Um elemento novo expulsa os menores do fim (nunca serão máximo enquanto o novo estiver na janela), e o índice no início sai quando deixa a janela." },
    { t: 'src', ref: 'RangeMin.slidingMax', title: 'Máximo de janela deslizante' },
    { t: 'callout', tone: 'info', title: 'Porque é O(n)', text: "Cada índice entra uma vez e sai uma vez do deque. O laço `while` interno parece O(n) por iteração, mas o total de saídas é ≤ n (análise amortizada)." },
    { t: 'complexity', rows: [
      { op: 'Sparse Table: construir', avg: 'O(n log n)', worst: 'O(n log n)', note: 'espaço O(n log n)' },
      { op: 'Sparse Table: consulta', avg: 'O(1)', worst: 'O(1)', note: 'só operações idempotentes (min, max, gcd)' },
      { op: 'Árvore de segmentos', avg: 'O(log n)', worst: 'O(log n)', note: 'permite actualizar' },
      { op: 'Janela deslizante (deque)', avg: 'O(n)', worst: 'O(n)', note: 'espaço O(k)' },
    ] },
    { t: 'h', text: 'Sparse Table por dentro' },
    { t: 'list', items: [
      "**Forma da tabela**: a linha `j` guarda o mínimo de cada bloco de `2^j` elementos e tem `n − 2^j + 1` entradas (as linhas encurtam). Há `⌊log₂ n⌋ + 1` linhas: para 10⁶ elementos são 20.",
      "**Construção por duplicação**: um bloco de `2^j` é a união de dois blocos **disjuntos** de `2^(j-1)`. Cada célula custa O(1), logo a construção é proporcional ao tamanho da tabela: O(n log n).",
      "**Consulta**: para um intervalo de comprimento `len`, escolhe-se o maior `j` com `2^j ≤ len`. Os blocos que começam em `l` e que acabam em `r` têm ambos `2^j` elementos e, como `2^j > len / 2`, cobrem o intervalo todo, sobrepondo-se no meio.",
      "**O logaritmo**: a tabela `log[]` pré-calculada evita vírgula flutuante. Em Java, `31 - Integer.numberOfLeadingZeros(len)` dá o mesmo valor sem tabela e é normalmente compilado para uma única instrução de CPU.",
      "**Localidade**: uma consulta lê duas posições da mesma linha, potencialmente distantes. Continua a ser O(1), mas em tabelas que não cabem na cache cada consulta pode custar duas falhas de cache.",
    ] },
    { t: 'callout', tone: 'trap', title: 'Que operações servem', text: "A consulta com sobreposição exige uma operação **idempotente** (`f(x, x) = x`) e associativa: `min`, `max`, `gcd`, `AND`, `OR` bit a bit. **Soma**, produto e XOR contariam a zona sobreposta duas vezes. Para soma estática usa prefix sums (O(1) por consulta, O(n) de memória); para soma com actualizações, Fenwick." },
    { t: 'callout', tone: 'tip', title: 'Devolver o índice, não o valor', text: "Guardar na tabela o **índice** do mínimo (e comparar `a[t[j][i]]`) custa o mesmo e responde a «onde está o mínimo?», que é o que a redução LCA → RMQ e muitos problemas de histogramas precisam." },
    { t: 'h', text: 'Deque monótono: invariante e detalhes do JDK' },
    { t: 'p', text: "**Invariante** antes de responder na posição `i`: o deque contém índices crescentes, todos dentro da janela, com valores **estritamente decrescentes**. Consequência: a frente é o máximo da janela. Prova da remoção: se `j < i` e `a[j] ≤ a[i]`, qualquer janela futura que contenha `j` também contém `i` (porque `j` sai primeiro), logo `j` nunca mais é necessário." },
    { t: 'list', items: [
      "**Índices, não valores**: guardar o índice é o que permite saber quando o elemento da frente saiu da janela. Com valores também se consegue, mas é preciso manter os repetidos e comparar com o valor que sai; com índices a decisão é directa.",
      "**Comparação** `<=` ou `<`: com `<=` (o código do laboratório) os empates expulsam o mais antigo e o deque fica estritamente decrescente; com `<` ficam os dois. Ambos dão o máximo certo; `<=` mantém o deque mais curto.",
      "**Porquê** `ArrayDeque`: array circular, sem nós por elemento, não aceita `null`. É a escolha certa face a `LinkedList`, que aloca um nó por inserção e espalha os elementos pela memória.",
      "**Boxing**: `Deque<Integer>` guarda objectos. Índices pequenos vêm da cache de `Integer` (−128 a 127 por omissão); os restantes alocam. Em código crítico, um `int[]` de tamanho `n` com dois índices (`head`, `tail`) faz o mesmo deque sem alocar: cada índice entra uma vez, por isso o array nunca precisa de mais de `n` posições.",
    ] },
    { t: 'code', title: 'O mesmo deque sobre um int[] (sem boxing)', code: `int[] slidingMax(int[] a, int k) {
    int n = a.length, head = 0, tail = 0;            // deque = dq[head .. tail-1]
    int[] dq = new int[n], out = new int[n - k + 1];
    for (int i = 0; i < n; i++) {
        while (tail > head && a[dq[tail - 1]] <= a[i]) tail--;   // expulsar dominados
        dq[tail++] = i;
        if (dq[head] <= i - k) head++;                           // a frente saiu da janela
        if (i >= k - 1) out[i - k + 1] = a[dq[head]];
    }
    return out;
}` },
    { t: 'h', text: 'Pilha monótona, deque monótono e heap' },
    { t: 'list', items: [
      "**Pilha monótona** (módulo de pilhas, `nextGreater`): só se remove do **fim**. Responde a «próximo maior / menor» e a larguras em histogramas; não há janela a expirar.",
      "**Deque monótono**: é a pilha monótona com remoção também pela **frente**, para elementos que saem da janela. Serve para janelas de tamanho fixo e para janelas variáveis em que a esquerda só avança.",
      "**Heap com remoção preguiçosa**: O(n log n). Só compensa quando a janela não é contígua ou os elementos saem por ordem arbitrária; para janelas deslizantes o deque é mais simples e mais rápido.",
      "**Mapa ordenado de contagens** (`TreeMap`): O(n log k), mas dá também o mínimo, o k-ésimo e remoção de qualquer valor. É a ferramenta quando se precisa de mais do que o extremo.",
    ] },
    { t: 'h', text: 'Ligação: LCA via RMQ' },
    { t: 'p', text: "O menor ancestral comum reduz-se a um mínimo de intervalo. Faz-se um **percurso de Euler** da árvore (regista o nó a cada entrada e a cada regresso de um filho: 2n−1 registos) com a profundidade de cada registo. O LCA de `u` e `v` é o nó de **menor profundidade** entre a primeira ocorrência de `u` e a primeira de `v`. Com uma sparse table sobre as profundidades (guardando índices), cada LCA custa O(1) depois de O(n log n) de pré-processamento. No Pede Aqui: «qual a categoria comum mais específica de dois pratos?» numa árvore de categorias." },
    { t: 'complexity', title: 'Que estrutura de intervalo escolher', rows: [
      { op: 'Prefix sums', avg: 'O(1)', worst: 'O(1)', note: 'soma estática; construção O(n); sem actualizações' },
      { op: 'Sparse Table', avg: 'O(1)', worst: 'O(1)', note: 'min/max/gcd estáticos; memória O(n log n)' },
      { op: 'Fenwick', avg: 'O(log n)', worst: 'O(log n)', note: 'soma com actualizações pontuais; memória O(n)' },
      { op: 'Árvore de segmentos', avg: 'O(log n)', worst: 'O(log n)', note: 'qualquer operação associativa; actualizações de intervalo com lazy' },
      { op: 'Deque monótono', avg: 'O(1) amortizado', worst: 'O(k)', note: 'só janelas cujos extremos avançam; uma passagem' },
    ] },
    { t: 'callout', tone: 'real', title: 'Mundo real', text: "Menor ancestral comum (LCA) via Euler tour + RMQ, janelas de máximo/mínimo em séries temporais (Bollinger, picos de CPU), processamento de sinais e visão computacional (filtros de máximo)." },
    { t: 'usecase', title: 'Pico de pedidos por janela de 15 minutos', context: "O painel do Pede Aqui mostra o pico de pedidos por minuto em cada janela de 15 minutos durante o dia.", problem: "1440 minutos × janelas deslizantes; recalcular o máximo da janela com laço dá O(n·k).", solution: "Deque monótono: uma passagem pelos 1440 pontos. Se os dados de um dia fixo são consultados com intervalos arbitrários (comparar manhã vs tarde), Sparse Table dá O(1) por pergunta depois da pré-construção.", rejected: ["Árvore de segmentos: sobredimensionada, os dados históricos não mudam.", "Recalcular o máximo por janela: O(n·k), desnecessariamente lento."] },
    { t: 'interview', level: 'Difícil', title: 'Sliding Window Maximum', statement: "Dado `a` e `k`, devolve o máximo de cada janela de tamanho `k`.", steps: [
      { title: 'Linha de base', text: "Máximo por laço em cada janela: O(n·k)." },
      { title: 'Heap', text: "Max-heap com remoção preguiçosa: O(n log n). Melhor, mas há O(n)." },
      { title: 'Observação', text: "Se `a[j] ≤ a[i]` com `j < i`, `j` nunca será máximo (sai da janela antes de `i`). Podemos descartá-lo." },
      { title: 'Invariante', text: "O deque guarda índices com valores estritamente decrescentes; o máximo está sempre na frente." },
      { title: 'Código', text: "Remover do fim os dominados; remover da frente o que saiu.", ref: 'RangeMin.slidingMax' },
    ], complexity: 'O(n) tempo, O(k) espaço.', followups: ['Mínimo e máximo em simultâneo? (dois deques)', 'Maior subarray com diferença ≤ limite? (janela variável com dois deques)'] },
    { t: 'interview', level: 'Médio', title: 'Mínimo de intervalo com muitas consultas', statement: "Um vector fixo de 10⁶ elementos e 10⁶ consultas `min(l, r)`. Como responder depressa?", steps: [
      { title: 'Ingénuo', text: "O(n) por consulta: 10¹² operações. Inviável." },
      { title: 'Estático?', text: "Sem actualizações, pré-processar é grátis. Sparse Table: O(1) por consulta." },
      { title: 'Ideia', text: "`t[j][i]` = mínimo de `a[i .. i+2^j-1]`; `t[j][i] = min(t[j-1][i], t[j-1][i+2^(j-1)])`." },
      { title: 'Consulta', text: "Com `j = floor(log2(r-l+1))`, o mínimo de `t[j][l]` e `t[j][r-2^j+1]`.", ref: 'RangeMin.sparseTable' },
      { title: 'Troca', text: "Memória O(n log n): 20 vectores de 10⁶ inteiros (~80 MB). Se for demasiado, árvore de segmentos." },
    ], complexity: 'O(n log n) construção, O(1) por consulta.', followups: ['Com actualizações? (árvore de segmentos)', 'Soma de intervalo? (prefix sums; sparse table não serve)'] },
    { t: 'interview', level: 'Médio', title: 'Maior subarray com amplitude limitada', statement: "Dado `a` e `limit ≥ 0`, devolve o comprimento do maior subarray contíguo em que `max − min ≤ limit`.", steps: [
      { title: 'Janela variável', text: "Se uma janela é válida, qualquer subjanela também é (encolher não aumenta a amplitude). Isto permite dois ponteiros: a direita avança sempre; a esquerda avança só quando a janela fica inválida." },
      { title: 'O que falta', text: "É preciso o máximo e o mínimo da janela actual em O(1), com a janela a mudar nas duas pontas. Recalcular custa O(k) por passo." },
      { title: 'Dois deques', text: "Um deque decrescente dá o máximo, outro crescente dá o mínimo. Ambos recebem o índice `r`; ao avançar `l`, sai da frente de cada um o índice que ficou para trás." },
      { title: 'Código', text: "O `while` interior termina sempre: com `l == r` a amplitude é 0.", code: `int longest(int[] a, int limit) {
    Deque<Integer> mx = new ArrayDeque<>(), mn = new ArrayDeque<>();
    int best = 0, l = 0;
    for (int r = 0; r < a.length; r++) {
        while (!mx.isEmpty() && a[mx.peekLast()] <= a[r]) mx.pollLast();
        while (!mn.isEmpty() && a[mn.peekLast()] >= a[r]) mn.pollLast();
        mx.addLast(r); mn.addLast(r);
        while (a[mx.peekFirst()] - a[mn.peekFirst()] > limit) {   // inválida: encolher pela esquerda
            l++;
            if (mx.peekFirst() < l) mx.pollFirst();
            if (mn.peekFirst() < l) mn.pollFirst();
        }
        best = Math.max(best, r - l + 1);
    }
    return best;
}` },
      { title: 'Custo', text: "Cada índice entra e sai uma vez de cada deque e `l` só avança: O(n) no total." },
    ], complexity: 'O(n) tempo, O(n) espaço no pior caso.', followups: ['Com `TreeMap` de contagens? (O(n log n), mais curto de escrever)', 'E se os valores puderem dar overflow na subtracção? (comparar em `long`)'] },
    { t: 'quiz', questions: [
      { q: "Porque a sparse table usa blocos sobrepostos?", options: ["Erro de implementação", "min é idempotente: contar um elemento duas vezes não muda o resultado", "Poupa memória", "Para ordenar"], answer: 1, why: "Para somas a sobreposição contaria duas vezes; para min, max e gcd é inofensiva." },
      { q: "Porque o deque monótono é O(n)?", options: ["Usa hash", "Cada índice entra e sai no máximo uma vez", "k é pequeno", "O deque é de tamanho 1"], answer: 1, why: "O total de remoções é limitado pelo total de inserções." },
      { q: "Para qual destas operações a consulta O(1) da sparse table dá o resultado errado?", options: ["`max`", "`gcd`", "Soma", "`AND` bit a bit"], answer: 2, why: "A soma não é idempotente: os elementos da zona sobreposta seriam contados duas vezes." },
      { q: "Porque o deque monótono guarda índices em vez de valores?", options: ["Ocupam menos memória", "Para saber quando o elemento da frente saiu da janela, mesmo com valores repetidos", "Porque `ArrayDeque` não aceita valores", "Para ordenar mais depressa"], answer: 1, why: "A expiração decide-se pela posição (`índice ≤ i − k`), não pelo valor." },
    ] },
    { t: 'sources', items: [
      { label: 'cp-algorithms: Lowest Common Ancestor (Euler tour + RMQ)', url: 'https://cp-algorithms.com/graph/lca.html' },
      { label: 'cp-algorithms: Minimum stack / Minimum queue', url: 'https://cp-algorithms.com/data_structures/stack_queue_modification.html' },
      { label: 'Bender & Farach-Colton (2000), The LCA Problem Revisited', url: 'https://link.springer.com/chapter/10.1007/10719839_9' },
      { label: 'Gil & Werman (1993), Computing 2-D min, median, and max filters', url: 'https://ieeexplore.ieee.org/document/232084' },
      { label: 'cp-algorithms: Sparse Table', url: 'https://cp-algorithms.com/data_structures/sparse-table.html' },
      { label: 'JDK: ArrayDeque', url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayDeque.html' },
    ] },
  ],
}
