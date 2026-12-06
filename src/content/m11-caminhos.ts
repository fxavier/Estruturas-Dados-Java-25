import type { Module } from '../types'
export const m11: Module = {
  id: 'caminhos', part: 'Parte 4 · Grafos', title: 'Caminhos mínimos: Dijkstra, Bellman-Ford e A*', icon: '🧭', minutes: 60,
  summary: 'Dijkstra com PriorityQueue, relaxação, pesos negativos, A* e como se faz routing a sério.',
  blocks: [
    { t: 'p', text: "Em grafos com pesos, o caminho mais curto minimiza a soma dos pesos. O algoritmo de **Dijkstra** (1959) mantém uma estimativa de distância por nó e fixa, a cada passo, o nó não fixado com menor estimativa. Funciona **só com pesos não negativos**: com um peso negativo, um nó já fixado poderia melhorar depois." },
    { t: 'viz', title: 'Dijkstra a partir de A', caption: 'Vê a fila de prioridade e a relaxação de arestas. Pesos nas arestas; distâncias provisórias por cima dos nós.', variants: [{ label: 'Dijkstra', kind: 'graph-dijkstra' }] },
    { t: 'src', ref: 'Graphs.dijkstra', title: 'Dijkstra com PriorityQueue e lazy deletion' },
    { t: 'callout', tone: 'info', title: 'Porque lazy deletion', text: "`PriorityQueue` do JDK não tem decrease-key. Em vez de actualizar a entrada de um nó, insere-se outra com a distância melhor; ao retirar uma entrada com distância maior que a conhecida (`cur[0] > dist[u]`), ignora-se. A fila pode ter O(E) entradas, e o custo fica O((V+E) log V)." },
    { t: 'complexity', title: 'Escolher o algoritmo', rows: [
      { op: 'BFS', avg: 'O(V+E)', worst: 'O(V+E)', note: 'sem pesos' },
      { op: '0-1 BFS (Deque)', avg: 'O(V+E)', worst: 'O(V+E)', note: 'pesos só 0 ou 1: arestas 0 vão à frente' },
      { op: 'Dijkstra (heap binário)', avg: 'O((V+E) log V)', worst: 'O((V+E) log V)', note: 'pesos ≥ 0' },
      { op: 'Bellman-Ford', avg: 'O(V·E)', worst: 'O(V·E)', note: 'pesos negativos; detecta ciclos negativos' },
      { op: 'Floyd-Warshall', avg: 'O(V³)', worst: 'O(V³)', note: 'todos os pares; V pequeno' },
      { op: 'A*', avg: 'depende da heurística', worst: 'como Dijkstra', note: 'heurística admissível: nunca sobrestima' },
    ] },
    { t: 'h', text: 'A*: Dijkstra com direcção' },
    { t: 'p', text: "A* ordena a fila por `g(n) + h(n)`: custo acumulado mais uma estimativa do que falta (por exemplo, distância em linha recta ao destino). Com `h` **admissível** (nunca sobrestima) o resultado é óptimo; com `h` consistente, cada nó é expandido no máximo uma vez. Explora muito menos nós que Dijkstra quando o destino é conhecido." },
    { t: 'callout', tone: 'real', title: 'Como se faz routing a sério', text: "Em redes viárias grandes, Dijkstra puro é lento. Motores como OSRM e Valhalla pré-processam o grafo com **Contraction Hierarchies** (atalhos entre nós importantes) e respondem em milissegundos. Para ETA em tempo real, combinam-se pesos variáveis com o tempo (trânsito) sobre o mesmo grafo." },
    { t: 'h', text: 'Porque Dijkstra está correcto (e onde a prova parte)' },
    { t: 'p', text: "O invariante: **quando um nó `u` sai da fila com a menor estimativa, `dist[u]` já é a distância real.** Esboço da prova por contradição: supõe que existia um caminho mais curto até `u`. Esse caminho sai do conjunto dos nós já fixados por algum nó `y` ainda não fixado. A estimativa de `y` já foi relaxada a partir de um nó fixado, por isso é exacta até aí, e como `u` foi escolhido como mínimo, `dist[y] >= dist[u]`. O resto do caminho de `y` até `u` só pode **somar** pesos não negativos; logo esse caminho não pode ser mais curto que `dist[u]`. Contradição." },
    { t: 'p', text: "A única hipótese usada é «o resto do caminho não pode diminuir o total». Com uma aresta negativa, cai. Exemplo mínimo: `A→B` com peso 2, `A→C` com peso 5, `C→B` com peso −4. Dijkstra fixa `B` com distância 2 (é o mínimo na fila), mas o caminho `A→C→B` custa 1. Quando `C` é processado, `B` já está fixado, e tudo o que foi relaxado a partir de `B` ficou errado." },
    { t: 'callout', tone: 'trap', title: 'Somar uma constante não resolve', text: "Somar o módulo do menor peso a todas as arestas para as tornar positivas **muda o problema**: caminhos com mais arestas são penalizados mais vezes, e o caminho mínimo pode passar a ser outro. A reponderação correcta é a de Johnson, que usa potenciais calculados com Bellman-Ford." },
    { t: 'h', text: 'Detalhes de implementação que partem em produção' },
    { t: 'list', items: [
      "**Comparador da fila**: `(a, b) -> a[0] - b[0]` pode dar overflow em `int` e ordenar mal. Usa `Comparator.comparingLong(a -> a[0])` ou `Long.compare`.",
      "**Infinito**: com `Integer.MAX_VALUE` como «não alcançado», `dist[u] + w` dá overflow para negativo e parece um caminho óptimo. Usa `long`, ou relaxa apenas a partir de nós já alcançados (é o que acontece naturalmente quando só relaxas a partir do que sai da fila).",
      "**Paragem antecipada**: se só interessa um destino, pára quando ele **sai** da fila (não quando entra): só à saída a distância é final.",
      "**Caminho**: guarda `prev[v] = u` em cada relaxação bem sucedida e reconstrói do destino para a origem, como na BFS.",
      "**Fila com entradas obsoletas**: com lazy deletion a fila chega a O(E) entradas. Não é um problema de correcção, mas conta para a memória em grafos densos.",
    ] },
    { t: 'code', title: 'A relaxação, com caminho', code: `// dentro do ciclo, depois de retirar (d, u) da fila e de ignorar entradas obsoletas
for (Edge e : adj.get(u)) {
    long nd = dist[u] + e.w();
    if (nd < dist[e.to()]) {
        dist[e.to()] = nd;
        prev[e.to()] = u;                       // de onde cheguei
        pq.add(new long[]{nd, e.to()});
    }
}` },
    { t: 'p', text: "Sobre a complexidade: com heap binário cada inserção e extracção custa O(log), e há no máximo uma inserção por relaxação bem sucedida, daí O((V+E) log V). Com um heap de Fibonacci (decrease-key em O(1) amortizado) o limite teórico desce para O(E + V log V), mas as constantes são altas e raramente compensa. Em grafos **densos** (E próximo de V²), a versão sem heap, que procura o mínimo num array em O(V) por iteração, custa O(V²) e é a melhor escolha." },
    { t: 'h', text: 'Bellman-Ford: pesos negativos e limite de arestas' },
    { t: 'p', text: "Bellman-Ford relaxa **todas** as arestas, `V−1` vezes. Porque chega: um caminho mínimo sem ciclos tem no máximo `V−1` arestas, e depois da ronda `i` estão correctas todas as distâncias cujo caminho mínimo usa até `i` arestas. Se uma ronda extra (a `V`-ésima) ainda melhorar alguma distância, existe um **ciclo de peso negativo** alcançável, e «caminho mínimo» deixa de estar definido. O código testado está no módulo de grafos avançados." },
    { t: 'list', items: [
      "**Paragem antecipada**: se uma ronda não alterar nada, termina. Em grafos reais converge em muito menos de V−1 rondas.",
      "**Limite de arestas**: a ronda `i` corresponde a caminhos com até `i` arestas. É a ferramenta natural para «o mais barato com no máximo K escalas» (ver o exercício abaixo).",
      "**Arbitragem**: com taxas de câmbio como pesos `−log(taxa)`, um ciclo negativo é uma sequência de trocas que multiplica o dinheiro. Detecta-se com a ronda extra.",
      "**Protocolos de encaminhamento por vector de distâncias** (RIP) são uma versão distribuída de Bellman-Ford: cada nó relaxa com base nas tabelas dos vizinhos.",
    ] },
    { t: 'h', text: 'A* na prática: escolher a heurística' },
    { t: 'p', text: "A* é Dijkstra com a fila ordenada por `g + h`. Com `h = 0` é exactamente Dijkstra; quanto mais perto `h` estiver do custo real restante (sem o ultrapassar), menos nós são expandidos. A heurística tem de estar nas **mesmas unidades** dos pesos." },
    { t: 'complexity', title: 'Heurísticas admissíveis habituais', head: ['Movimento', 'Heurística', 'Fórmula', 'Nota'], rows: [
      { op: 'Grelha, 4 direcções', avg: 'Manhattan', worst: '|dx| + |dy|', note: 'custo 1 por passo' },
      { op: 'Grelha, 8 direcções, custo 1', avg: 'Chebyshev', worst: 'max(|dx|, |dy|)', note: 'diagonal custa o mesmo' },
      { op: 'Mapa, pesos em metros', avg: 'linha recta (haversine)', worst: '—', note: 'nenhuma estrada é mais curta que a recta' },
      { op: 'Mapa, pesos em segundos', avg: 'linha recta ÷ velocidade máxima', worst: '—', note: 'dividir pela velocidade média sobrestimaria: deixa de ser admissível' },
    ] },
    { t: 'callout', tone: 'info', title: 'Trocar optimalidade por velocidade', text: "O A* **ponderado** usa `g + ε·h` com ε > 1: explora ainda menos nós e devolve um caminho que custa, no máximo, ε vezes o óptimo. É uma troca explícita e limitada, útil quando «bom e já» vale mais do que «óptimo daqui a um segundo»." },
    { t: 'h', text: 'Variantes que resolvem problemas inteiros' },
    { t: 'list', items: [
      "**0-1 BFS**: pesos só 0 ou 1. Um `ArrayDeque` substitui o heap: arestas de peso 0 entram à frente, as de peso 1 atrás. O(V+E).",
      "**DAG**: relaxar as arestas por ordem topológica dá caminhos mínimos em O(V+E), **mesmo com pesos negativos** (não há ciclos). Trocando mínimo por máximo obtém-se o caminho crítico de um plano de tarefas.",
      "**Dijkstra sobre estados**: o nó passa a ser `(local, estado)`, por exemplo (cruzamento, bateria restante). O algoritmo é o mesmo; o grafo é que cresce.",
      "**Caminho minimax**: minimizar a **maior** aresta do caminho (o troço mais perigoso, o maior desnível) em vez da soma. Basta trocar `dist[u] + w` por `max(dist[u], w)`; a prova de Dijkstra continua válida porque o custo nunca diminui ao estender o caminho.",
      "**Todos os pares**: Floyd-Warshall em O(V³) para V pequeno; para grafos esparsos, um Dijkstra por origem.",
    ] },
    { t: 'code', title: '0-1 BFS com ArrayDeque', code: `int[] dist = new int[n];
Arrays.fill(dist, Integer.MAX_VALUE);
var dq = new ArrayDeque<Integer>();
dist[src] = 0;
dq.add(src);
while (!dq.isEmpty()) {
    int u = dq.pollFirst();
    for (int[] e : adj.get(u)) {                // e = {v, peso 0 ou 1}
        int v = e[0], nd = dist[u] + e[1];
        if (nd < dist[v]) {
            dist[v] = nd;
            if (e[1] == 0) dq.addFirst(v); else dq.addLast(v);
        }
    }
}` },
    { t: 'usecase', title: 'Tempo de entrega entre armazém e cliente', context: 'O Pede Aqui calcula a ETA a mostrar ao cliente com base no tempo de percurso de mota.', problem: 'Distância em linha recta ignora ruas cortadas, sentidos únicos e a ponte Maputo-Katembe.', solution: 'Grafo viário (OpenStreetMap) com pesos em segundos. Para o dia a dia, delegar a um motor de routing (OSRM/Valhalla) auto-alojado; internamente, Dijkstra/A* sobre o grafo da zona para prototipar e testar. A ETA final soma tempo de preparação e margem observada.', rejected: ['API externa de mapas para cada pedido: custo e latência por chamada, dependência de rede instável.', 'Distância euclidiana: subestima sistematicamente nas zonas com rios, lagoas e estradas em falta.'] },
    { t: 'interview', level: 'Médio', title: 'Tempo para o sinal chegar a todos os nós', statement: 'Tens `n` nós numerados de 1 a `n` e arestas dirigidas `times[i] = (u, v, w)`: sinal de `u` a `v` demora `w`. Um sinal parte do nó `k`. Quanto tempo até todos o receberem? Devolve -1 se algum nunca receber.', steps: [
      { title: 'Traduzir', text: "Tempo até **todos** receberem = maior distância mínima a partir de `k`. Se algum for inalcançável, -1." },
      { title: 'Escolher o algoritmo', text: "Pesos positivos, uma só origem: Dijkstra. BFS não serve (pesos diferentes); Bellman-Ford serviria mas é O(V·E)." },
      { title: 'Construir a lista de adjacência', text: "Índices 1..n: alocar `n+1` listas (posição 0 não usada)." },
      { title: 'Código', text: 'Reutiliza o Dijkstra testado e reduz com o máximo.', ref: 'Graphs.networkDelay' },
      { title: 'Casos limite', text: "`n = 1`: resposta 0. Nó inalcançável: `Long.MAX_VALUE` em `dist` → devolve -1. Não somar a `Long.MAX_VALUE` (overflow): o Dijkstra só relaxa a partir de nós alcançáveis." },
    ], complexity: 'O((V+E) log V) tempo, O(V+E) espaço.', followups: ['E com pesos negativos? (Bellman-Ford, ou reponderação de Johnson)', 'Reconstruir o caminho? (guardar `prev[v]`)'] },
    { t: 'interview', level: 'Médio', title: 'Rota mais barata com no máximo K transbordos', statement: 'Tens `n` pontos de recolha e ligações dirigidas `(de, para, custo)`. Qual o custo mínimo para levar uma encomenda de `src` a `dst` passando por **no máximo `k` pontos intermédios**? Devolve -1 se não for possível.', steps: [
      { title: 'Porque o Dijkstra simples falha', text: "Dijkstra fixa cada nó com o menor custo e nunca mais o revisita. Mas aqui o caminho mais barato até um nó pode gastar demasiados transbordos, e um caminho mais caro com menos transbordos pode ser o único que ainda chega ao destino. O estado relevante é `(nó, arestas usadas)`, não só o nó." },
      { title: 'Traduzir a restrição', text: "`k` pontos intermédios = no máximo `k + 1` arestas. Preciso da distância mínima **usando até k+1 arestas**." },
      { title: 'Bellman-Ford limitado', text: "A ronda `i` de Bellman-Ford dá exactamente os mínimos com até `i` arestas, **desde que cada ronda só use valores da ronda anterior**. Relaxar in-place deixaria uma ronda encadear várias arestas; por isso copia-se o array." },
      { title: 'Código', text: "Infinito a metade do máximo para a soma não dar overflow.", code: `int cheapest(int n, int[][] edges, int src, int dst, int k) {
    final int INF = Integer.MAX_VALUE / 2;
    int[] dist = new int[n];
    Arrays.fill(dist, INF);
    dist[src] = 0;
    for (int round = 0; round <= k; round++) {        // k intermédios = k+1 arestas
        int[] next = dist.clone();                    // lê só da ronda anterior
        for (int[] e : edges)                         // e = {de, para, custo}
            if (dist[e[0]] + e[2] < next[e[1]]) next[e[1]] = dist[e[0]] + e[2];
        dist = next;
    }
    return dist[dst] >= INF ? -1 : dist[dst];
}` },
      { title: 'Alternativa', text: "Dijkstra sobre o estado `(nó, arestas usadas)`, com `best[nó][arestas]`: também correcto, mais código. A versão Bellman-Ford é mais curta e difícil de errar." },
    ], complexity: 'O(k · E) tempo, O(V) espaço.', followups: ['E se quiseres o caminho, não só o custo? (guardar `prev` por ronda)', 'E com custos negativos (descontos)? (esta versão já funciona: é Bellman-Ford)'] },
    { t: 'quiz', questions: [
      { q: 'Porque Dijkstra falha com arestas de peso negativo?', options: ['A fila não aceita negativos', 'Um nó já fixado pode ter um caminho melhor descoberto mais tarde', 'Porque só funciona em DAG', 'Por overflow'], answer: 1, why: 'A garantia "o nó extraído tem distância final" assume que nenhum caminho posterior pode ser mais curto.' },
      { q: 'Uma heurística A* admissível…', options: ['nunca sobrestima o custo restante', 'é sempre zero', 'tem de ser a distância de Manhattan', 'garante tempo linear'], answer: 0, why: 'Admissível = ≤ custo real restante, o que preserva a optimalidade.' },
      { q: 'Porque bastam V−1 rondas no Bellman-Ford (sem ciclos negativos)?', options: ['Porque há V−1 arestas', 'Porque um caminho mínimo sem ciclos tem no máximo V−1 arestas, e a ronda i acerta os caminhos com até i arestas', 'Porque o heap tem V−1 níveis', 'É uma heurística'], answer: 1, why: 'Cada ronda estende em uma aresta os caminhos já correctos; V−1 arestas chegam para qualquer caminho simples.' },
      { q: 'Num DAG com alguns pesos negativos, qual a forma mais eficiente de obter caminhos mínimos de uma origem?', options: ['Dijkstra', 'Bellman-Ford, O(V·E)', 'Relaxar as arestas por ordem topológica, O(V+E)', 'Floyd-Warshall'], answer: 2, why: 'Sem ciclos, processar os nós em ordem topológica garante que, ao relaxar a partir de um nó, a sua distância já é final, com qualquer sinal de peso.' },
    ] },
    { t: 'sources', items: [
      { label: 'CP-Algorithms: Bellman-Ford', url: 'https://cp-algorithms.com/graph/bellman_ford.html' },
      { label: 'CP-Algorithms: 0-1 BFS', url: 'https://cp-algorithms.com/graph/01_bfs.html' },
      { label: 'Dijkstra (1959), A note on two problems in connexion with graphs', url: 'https://link.springer.com/article/10.1007/BF01386390' },
      { label: 'Hart, Nilsson, Raphael (1968), A*', url: 'https://ieeexplore.ieee.org/document/4082128' },
      { label: 'Project OSRM', url: 'https://project-osrm.org/' },
      { label: 'Geisberger et al., Contraction Hierarchies (2008)', url: 'https://link.springer.com/chapter/10.1007/978-3-540-68552-4_24' },
      { label: 'Sedgewick & Wayne, 4.4 Shortest Paths', url: 'https://algs4.cs.princeton.edu/44sp/' },
    ] },
  ],
}
