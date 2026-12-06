import type { Module } from '../types'
export const m25: Module = {
  id: 'grafos-avancados', part: 'Parte 4 · Grafos', title: 'Grafos avançados: Bellman-Ford, Prim e SCC', icon: '🕸️', minutes: 60,
  summary: 'Pesos negativos e ciclos negativos, árvore geradora mínima com Prim e componentes fortemente ligadas (Tarjan).',
  blocks: [
    { t: 'p', text: "Dijkstra assume pesos não negativos. Este módulo cobre o que acontece quando essa hipótese cai e dois problemas de estrutura: a árvore geradora mínima por outro caminho (Prim) e as componentes fortemente ligadas." },
    { t: 'h', text: 'Bellman-Ford: pesos negativos' },
    { t: 'p', text: "Relaxar **todas** as arestas `V-1` vezes: depois da ronda `k`, as distâncias correctas para caminhos com até `k` arestas estão fixas. Se uma ronda extra ainda melhora algo, existe um **ciclo negativo** alcançável e as distâncias não têm sentido." },
    { t: 'src', ref: 'AdvancedGraphs.bellmanFord', title: 'Bellman-Ford com detecção de ciclo negativo' },
    { t: 'callout', tone: 'trap', title: 'Dijkstra com pesos negativos', text: "Dijkstra dá o resultado errado (não falha, apenas mente): fixa um nó ao retirá-lo da fila e nunca o revê. Um peso negativo posterior podia tê-lo melhorado." },
    { t: 'h', text: 'Prim: MST a crescer a partir de um nó' },
    { t: 'p', text: "Kruskal ordena arestas e usa Union-Find (módulo 12). Prim mantém uma fronteira numa `PriorityQueue` e junta sempre a aresta mais barata que sai da árvore. Prim favorece grafos **densos**; Kruskal, grafos **esparsos**." },
    { t: 'src', ref: 'AdvancedGraphs.prim', title: 'Prim com fila de prioridade' },
    { t: 'h', text: 'Componentes fortemente ligadas (Tarjan)' },
    { t: 'p', text: "Em grafos **orientados**, duas componentes são fortemente ligadas se há caminho entre elas nos dois sentidos. Condensar cada SCC num nó dá sempre um **DAG**, o que permite ordenação topológica em grafos com ciclos." },
    { t: 'src', ref: 'AdvancedGraphs.scc', title: 'Tarjan: low-link com pilha' },
    { t: 'callout', tone: 'info', title: 'Low-link', text: "`low[v]` é o menor índice de DFS alcançável a partir da subárvore de `v` usando no máximo uma aresta para trás dentro da pilha. Se `low[v] == idx[v]`, `v` é raiz de uma SCC e tudo o que está acima dele na pilha pertence-lhe." },
    { t: 'complexity', rows: [
      { op: 'Bellman-Ford', avg: 'O(V·E)', worst: 'O(V·E)', note: 'termina cedo se estabilizar; detecta ciclo negativo' },
      { op: 'Dijkstra (heap)', avg: 'O(E log V)', worst: 'O(E log V)', note: 'só pesos ≥ 0' },
      { op: 'Prim (heap binário)', avg: 'O(E log V)', worst: 'O(E log V)', note: 'O(V²) sem heap é melhor em grafos densos' },
      { op: 'Tarjan SCC', avg: 'O(V + E)', worst: 'O(V + E)', note: 'uma única DFS; recursão limita profundidade' },
    ] },
    { t: 'h', text: 'Porque bastam V−1 rondas (e o que o código faz a mais)' },
    { t: 'p', text: "Sem ciclos negativos, existe sempre um caminho mínimo **simples** (sem nós repetidos), que tem no máximo `V-1` arestas. A prova é por indução: se o caminho mínimo até `v` é `s → … → u → v` e, ao fim da ronda `k-1`, `dist[u]` já está correcta, então a ronda `k` relaxa a aresta `(u, v)` e fixa `dist[v]`. Cada ronda acerta pelo menos mais uma aresta de cada caminho mínimo." },
    { t: 'list', items: [
      "**Relaxação in-place**: o código do laboratório actualiza `dist` durante a ronda, por isso uma ronda pode propagar por várias arestas se a ordem ajudar. Converge mais depressa do que o limite, nunca mais devagar.",
      "**Paragem antecipada**: se uma ronda não altera nada, nenhuma ronda futura alterará (`changed == false`). Em grafos reais isto corta a maior parte das `V-1` rondas.",
      "**A guarda** `dist[u] < INF`: sem ela, `INF + peso negativo` «melhoraria» nós inalcançáveis. E `INF = Long.MAX_VALUE / 4` deixa folga para somar sem overflow.",
      "**Ciclo negativo alcançável**: só os ciclos alcançáveis a partir de `src` são detectados. Para qualquer ciclo no grafo, começa com todas as distâncias a 0 (equivale a uma fonte virtual ligada a todos com peso 0).",
    ] },
    { t: 'callout', tone: 'trap', title: 'In-place não serve para «no máximo k arestas»', text: "Se a pergunta limita o **número de arestas** do caminho (voos com até k escalas), a relaxação in-place faz batota: usa na mesma ronda uma distância acabada de melhorar. Aí cada ronda tem de ler de uma **cópia** da ronda anterior (ver o exercício «voos com escalas» abaixo)." },
    { t: 'h', text: 'Casos especiais que evitam Bellman-Ford' },
    { t: 'list', items: [
      "**DAG**: relaxar as arestas por **ordem topológica** (módulo de grafos) dá caminhos mínimos em O(V + E), mesmo com pesos negativos. O mesmo ciclo com `max` dá o **caminho mais longo**, que é como se calcula o caminho crítico de um plano de tarefas.",
      "**Pesos 0/1**: BFS com deque (0-1 BFS): aresta de peso 0 entra à frente, peso 1 entra atrás. O(V + E).",
      "**Todos os pares, grafo pequeno ou denso**: Floyd-Warshall, O(V³) tempo e O(V²) espaço, aceita pesos negativos.",
      "**Todos os pares, grafo esparso com pesos negativos**: algoritmo de Johnson (um Bellman-Ford para repesar as arestas para ≥ 0, depois um Dijkstra por nó).",
    ] },
    { t: 'code', title: 'Floyd-Warshall: todos os pares em três ciclos', code: `// dist[i][j] = peso da aresta i→j (INF se não existe); dist[i][i] = 0
for (int k = 0; k < n; k++)              // k = nó intermédio permitido: TEM de ser o ciclo exterior
    for (int i = 0; i < n; i++)
        for (int j = 0; j < n; j++)
            if (dist[i][k] < INF && dist[k][j] < INF && dist[i][k] + dist[k][j] < dist[i][j])
                dist[i][j] = dist[i][k] + dist[k][j];
// ciclo negativo: existe algum i com dist[i][i] < 0` },
    { t: 'p', text: "Floyd-Warshall é DP: depois da iteração `k`, `dist[i][j]` é o caminho mínimo que só usa como intermédios os nós `0..k`. Trocar a ordem dos ciclos (pôr `k` no interior) dá resultados errados sem qualquer erro visível." },
    { t: 'h', text: 'Prim por dentro: propriedade do corte e a fila do JDK' },
    { t: 'p', text: "Prim e Kruskal são correctos pela mesma razão, a **propriedade do corte**: para qualquer partição dos nós em dois grupos, a aresta mais leve que atravessa o corte pertence a alguma MST. Prim aplica-a ao corte «árvore actual / resto»; Kruskal, ao corte entre duas componentes do Union-Find. Ao contrário de Dijkstra, **pesos negativos não são problema** para uma MST: só interessa a ordem relativa dos pesos." },
    { t: 'list', items: [
      "**Versão lazy (a do laboratório)**: a fila pode conter várias entradas para o mesmo nó; as obsoletas são descartadas ao sair (`if (in[cur[1]]) continue`). A fila chega a ter até E entradas: O(E log E), que é O(E log V) porque E ≤ V².",
      "**Versão eager**: uma entrada por nó com *decrease-key*. A `PriorityQueue` do JDK **não tem** decrease-key e `remove(Object)` é O(n), por isso em Java a versão lazy é a escolha prática.",
      "**Grafo denso**: sem heap, um array `best[v]` e uma pesquisa linear do mínimo dão O(V²), melhor do que O(E log V) quando E ≈ V².",
      "**Grafo desligado**: Prim a partir de um nó só cobre a componente dele (o código devolve -1). Kruskal produz naturalmente uma **floresta** geradora mínima.",
    ] },
    { t: 'h', text: 'SCC na prática: Tarjan, Kosaraju e a pilha da JVM' },
    { t: 'list', items: [
      "**Ordem de saída**: Tarjan fecha primeiro as componentes de onde não se sai. Os ids de `comp[]` ficam em **ordem topológica inversa** da condensação: a componente 0 é um sumidouro. Percorrer os ids de forma decrescente dá uma ordem topológica válida.",
      "**Kosaraju**: duas DFS (uma no grafo, outra no grafo transposto pela ordem de fim decrescente). Mesma complexidade O(V + E), mais simples de explicar, mas precisa do grafo invertido e de duas passagens.",
      "**Recursão**: uma cadeia de 10⁵ a 10⁶ nós pode rebentar a pilha (`StackOverflowError`); o limite depende de `-Xss` e do tamanho de cada frame. Em produção, usar a versão iterativa com pilha explícita ou correr a DFS numa thread criada com tamanho de pilha maior.",
      "**A verificação** `on[w]` **não é opcional**: uma aresta para um nó já visitado mas **fora** da pilha aponta para uma componente já fechada e não pode baixar `low[v]`; ignorar esta verificação funde componentes distintas.",
    ] },
    { t: 'callout', tone: 'tip', title: '2-SAT é SCC', text: "Uma fórmula com cláusulas de dois literais (`a ou b`) vira um grafo de implicações (`não a → b`, `não b → a`). É satisfazível se e só se nenhuma variável estiver na mesma SCC que a sua negação. Serve para restrições binárias de configuração do tipo «se activo X, não posso activar Y»." },
    { t: 'complexity', title: 'Que algoritmo de caminhos mínimos escolher', rows: [
      { op: 'Sem pesos', avg: 'O(V + E)', worst: 'O(V + E)', note: 'BFS' },
      { op: 'Pesos ≥ 0', avg: 'O(E log V)', worst: 'O(E log V)', note: 'Dijkstra com heap' },
      { op: 'DAG (qualquer peso)', avg: 'O(V + E)', worst: 'O(V + E)', note: 'relaxar por ordem topológica' },
      { op: 'Pesos negativos, uma origem', avg: 'O(V·E)', worst: 'O(V·E)', note: 'Bellman-Ford; detecta ciclo negativo' },
      { op: 'Todos os pares, denso', avg: 'O(V³)', worst: 'O(V³)', note: 'Floyd-Warshall; espaço O(V²)' },
      { op: 'Todos os pares, esparso', avg: 'O(V·E log V)', worst: 'O(V·E log V)', note: 'Johnson, ou um Dijkstra por nó se os pesos forem ≥ 0' },
    ] },
    { t: 'callout', tone: 'real', title: 'Mundo real', text: "Arbitragem de câmbio (ciclo negativo nos logaritmos das taxas), RIP/distância-vector em routers (Bellman-Ford distribuído), análise de dependências cíclicas em gestores de pacotes e compiladores (SCC), grafos de chamadas e de links web." },
    { t: 'usecase', title: 'Detectar dependências cíclicas entre módulos de um monólito modular', context: "O backend do restaurantPRO é um monólito modular onde cada módulo declara dependências de outros.", problem: "Ciclos entre módulos impedem separar serviços e escondem acoplamento.", solution: "Construir o grafo orientado de dependências e correr SCC. Cada componente com mais de um módulo é um ciclo a quebrar. A condensação (DAG) dá a ordem de arranque e mostra por onde extrair primeiro.", rejected: ["Verificar ciclos só com DFS simples: diz que há ciclo mas não agrupa os módulos envolvidos.", "Inspecção manual: não escala e regressa no próximo PR."] },
    { t: 'interview', level: 'Difícil', title: 'Arbitragem de moedas', statement: "Dadas taxas de câmbio entre moedas, existe uma sequência de trocas que termina com mais dinheiro do que começou?", steps: [
      { title: 'Modelar', text: "Moedas são nós; taxa `r` é aresta. Um ciclo é lucrativo se o produto das taxas ao longo dele é > 1." },
      { title: 'Produto vira soma', text: "Usar pesos `-log(r)`: produto > 1 equivale a soma de pesos < 0, isto é, **ciclo negativo**." },
      { title: 'Algoritmo', text: "Bellman-Ford detecta ciclos negativos; se devolver `null`, há arbitragem. Para detectar ciclos em qualquer componente, iniciar com todas as distâncias a 0 (fonte virtual)." },
      { title: 'Código', text: "A detecção é a ronda extra.", ref: 'AdvancedGraphs.bellmanFord' },
      { title: 'Aviso', text: "Em ponto flutuante há erro de arredondamento; usar tolerância ou `BigDecimal`." },
    ], complexity: 'O(V·E).', followups: ['Como imprimir o ciclo? (guardar predecessores e recuar V vezes)', 'Porque não Dijkstra? (pesos negativos)'] },
    { t: 'interview', level: 'Médio', title: 'Rede ligada ao menor custo (cabos)', statement: "Liga todas as aldeias com o menor comprimento total de cabo.", steps: [
      { title: 'Reconhecer', text: "Ligar todos os nós com custo mínimo e sem ciclos é uma árvore geradora mínima." },
      { title: 'Escolher o algoritmo', text: "Poucas ligações possíveis: Kruskal. Muitas (grafo denso): Prim." },
      { title: 'Código', text: "Prim com heap; entradas obsoletas ignoradas ao retirar.", ref: 'AdvancedGraphs.prim' },
      { title: 'Ligação', text: "Se `taken < n`, o grafo não é ligado: devolver -1." },
    ], complexity: 'O(E log V).', followups: ['Segunda melhor MST?', 'Como actualizar a MST ao acrescentar uma aresta? (adicionar e remover a maior do ciclo)'] },
    { t: 'interview', level: 'Médio', title: 'Voo mais barato com no máximo K escalas', statement: "Dados voos `{origem, destino, preço}`, devolve o preço mínimo de `src` a `dst` com no máximo `k` escalas, ou -1 se não existir.", steps: [
      { title: 'Porque Dijkstra simples falha', text: "O caminho mais barato pode ter escalas a mais, e um caminho mais caro com menos escalas pode ser o único válido. O estado deixa de ser só o nó: passa a ser (nó, arestas usadas)." },
      { title: 'Ligação a Bellman-Ford', text: "Depois da ronda `i`, Bellman-Ford conhece os melhores caminhos com **até** `i` **arestas**. `k` escalas são `k+1` voos: correr exactamente `k+1` rondas." },
      { title: 'A armadilha da ronda', text: "Com relaxação in-place, uma ronda pode encadear dois voos e contar como um. Cada ronda lê de `dist` (ronda anterior) e escreve numa cópia `next`." },
      { title: 'Código', text: "O `clone` por ronda é o que garante o limite de arestas.", code: `int cheapest(int n, int[][] flights, int src, int dst, int k) {
    final int INF = Integer.MAX_VALUE / 2;
    int[] dist = new int[n];
    Arrays.fill(dist, INF);
    dist[src] = 0;
    for (int round = 0; round <= k; round++) {       // k escalas = k+1 voos
        int[] next = dist.clone();                   // ler sempre da ronda anterior
        for (int[] f : flights)
            if (dist[f[0]] < INF) next[f[1]] = Math.min(next[f[1]], dist[f[0]] + f[2]);
        dist = next;
    }
    return dist[dst] >= INF ? -1 : dist[dst];
}` },
      { title: 'Alternativa', text: "Dijkstra sobre o estado (nó, escalas usadas) também resolve, com O(E·k·log(V·k)). A versão Bellman-Ford é mais curta e tem menos sítios para errar." },
    ], complexity: 'O(k·E) tempo, O(V) espaço.', followups: ['E devolver o itinerário? (guardar predecessor por ronda)', 'E se houver milhões de voos e poucas consultas? (Dijkstra por estado, parando ao retirar `dst`)'] },
    { t: 'quiz', questions: [
      { q: "O que indica uma melhoria na ronda V de Bellman-Ford?", options: ["Fim normal", "Ciclo negativo alcançável", "Grafo desligado", "Peso zero"], answer: 1, why: "Sem ciclo negativo, V-1 rondas bastam para qualquer caminho simples." },
      { q: "A condensação das SCC de um grafo orientado é…", options: ["Uma árvore", "Um DAG", "Um ciclo", "Um grafo completo"], answer: 1, why: "Se houvesse ciclo entre componentes, estariam fundidas numa só." },
      { q: "Num DAG com pesos negativos, qual a forma mais barata de obter caminhos mínimos a partir de uma origem?", options: ["Dijkstra", "Bellman-Ford, O(V·E)", "Relaxar as arestas por ordem topológica, O(V + E)", "Floyd-Warshall"], answer: 2, why: "Num DAG, quando se processa um nó todos os seus predecessores já estão finais; uma passagem basta, com qualquer sinal de peso." },
      { q: "Porque é que o Prim do laboratório ignora entradas com `in[cur[1]]` verdadeiro?", options: ["Para evitar ciclos negativos", "A `PriorityQueue` não tem decrease-key: ficam entradas obsoletas do mesmo nó, que se descartam ao sair", "Porque o grafo é orientado", "Para ordenar as arestas"], answer: 1, why: "É a versão lazy: em vez de actualizar a prioridade, insere-se outra entrada e ignoram-se as antigas." },
    ] },
    { t: 'sources', items: [
      { label: 'Sedgewick & Wayne, 4.4 Shortest Paths (Bellman-Ford, DAG)', url: 'https://algs4.cs.princeton.edu/44sp/' },
      { label: 'Sedgewick & Wayne, 4.2 Directed Graphs (SCC, Kosaraju)', url: 'https://algs4.cs.princeton.edu/42digraph/' },
      { label: 'cp-algorithms: 2-SAT', url: 'https://cp-algorithms.com/graph/2SAT.html' },
      { label: 'Bellman (1958), On a routing problem', url: 'https://www.ams.org/journals/qam/1958-16-01/S0033-569X-1958-0102435-2/' },
      { label: 'Tarjan (1972), Depth-first search and linear graph algorithms', url: 'https://epubs.siam.org/doi/10.1137/0201010' },
      { label: 'Prim (1957), Shortest connection networks', url: 'https://ieeexplore.ieee.org/document/6773228' },
      { label: 'CLRS, Cap. 22 e 23 (SCC, MST)', url: 'https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/' },
    ] },
  ],
}
