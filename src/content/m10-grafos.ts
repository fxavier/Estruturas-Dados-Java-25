import type { Module } from '../types'
export const m10: Module = {
  id: 'grafos', part: 'Parte 4 · Grafos', title: 'Grafos: representação, BFS, DFS e ordenação topológica', icon: '🕸️', minutes: 65,
  summary: 'Lista de adjacência, BFS por camadas, DFS, ciclos, componentes e Kahn.',
  blocks: [
    { t: 'p', text: "Um grafo `G = (V, E)` modela relações: estradas (nós = cruzamentos), dependências (nós = tarefas), redes sociais. Pode ser **dirigido** ou não, **pesado** ou não. A primeira decisão de desenho é a representação." },
    { t: 'complexity', title: 'Representações', head: ['Representação', 'Espaço', 'Consulta', 'Nota'], rows: [
      { op: 'Lista de adjacência', avg: 'Espaço O(V+E)', worst: 'Aresta (u,v): O(grau)', note: 'a escolha por omissão: grafos esparsos' },
      { op: 'Matriz de adjacência', avg: 'Espaço O(V²)', worst: 'Aresta (u,v): O(1)', note: 'grafos densos ou V pequeno; `boolean[][]`/bitsets' },
      { op: 'Lista de arestas', avg: 'Espaço O(E)', worst: 'Vizinhos de u: O(E)', note: 'Kruskal, ordenar arestas' },
    ] },
    { t: 'h', text: 'BFS e DFS' },
    { t: 'viz', title: 'Percursos no mesmo grafo (A → F)', caption: 'BFS usa fila e visita por camadas; DFS usa pilha (recursão) e vai fundo primeiro.', variants: [{ label: 'BFS', kind: 'graph-bfs' }, { label: 'DFS', kind: 'graph-dfs' }] },
    { t: 'src', ref: 'Graphs.bfs', title: 'BFS: distâncias mínimas em arestas' },
    { t: 'callout', tone: 'trap', title: 'Marcar ao enfileirar', text: "Em BFS marca-se o nó como visitado **quando entra na fila**, não quando sai. Se marcares à saída, o mesmo nó pode ser inserido várias vezes por vizinhos diferentes, e a fila cresce para O(E)." },
    { t: 'callout', tone: 'trap', title: 'StackOverflowError', text: "DFS recursiva em grafos profundos (ex.: grelha 1000×1000) esgota a pilha da thread. Em Java usa `ArrayDeque` como pilha explícita, ou corre a recursão numa thread com pilha maior (`new Thread(null, r, name, stackSize)`) só se for inevitável." },
    { t: 'h', text: 'Ordenação topológica' },
    { t: 'p', text: "Num grafo dirigido acíclico (DAG), uma ordem topológica coloca cada nó antes de todos os que dependem dele. O algoritmo de Kahn retira repetidamente nós de grau de entrada 0. Se no fim sobrarem nós, existe um ciclo: não há ordem válida." },
    { t: 'src', ref: 'Graphs.topo', title: 'Kahn: ordem topológica e deteção de ciclos' },
    { t: 'src', ref: 'Graphs.numIslands', title: 'Componentes ligadas numa grelha (DFS iterativa)' },
    { t: 'callout', tone: 'real', title: 'Mundo real', text: "Resolução de dependências (Maven reactor, Gradle, npm, Terraform), planeamento de tarefas, análise de alcançabilidade em redes, recomendações em grafos sociais, detecção de impasses (ciclo no grafo de espera), PageRank, e navegação em estradas." },
    { t: 'h', text: 'Representar em Java: escolhas concretas' },
    { t: 'p', text: "A lista de adjacência tem várias formas em Java, com custos muito diferentes. Para nós numerados de `0` a `n-1`, uma lista de listas é o ponto de partida; para nós com nome, um mapa. Em grafos pesados, cada vizinho leva o peso consigo (um `record Edge(int to, int w)` ou um `int[]{v, w}`)." },
    { t: 'code', title: 'Três formas de lista de adjacência', code: `// 1) Nós 0..n-1
List<List<Integer>> adj = new ArrayList<>();
for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
adj.get(u).add(v);                 // dirigido: u -> v
adj.get(v).add(u);                 // não dirigido: acrescenta também o inverso

// 2) Nós com nome
Map<String, List<String>> ruas = new HashMap<>();
ruas.computeIfAbsent("Polana", k -> new ArrayList<>()).add("Sommerschield");

// 3) Com pesos
record Edge(int to, int w) {}
List<List<Edge>> pesado = new ArrayList<>();` },
    { t: 'p', text: "`List<List<Integer>>` guarda cada vizinho como referência para um `Integer` (boxing). Em grafos com milhões de arestas, o formato **CSR** (compressed sparse row) é muito mais compacto e amigo da cache: dois arrays de `int`, `offset[V+1]` e `target[E]`, em que os vizinhos de `u` são `target[offset[u]]` até `target[offset[u+1] - 1]`. Constrói-se uma vez (contar graus, somar prefixos, preencher) e é imutável: ideal para um grafo viário que se carrega no arranque." },
    { t: 'callout', tone: 'tip', title: 'Grafos implícitos', text: "Muitas vezes não é preciso construir o grafo. Numa grelha, os vizinhos calculam-se com um array de direcções; num puzzle, os vizinhos de um estado são as jogadas possíveis. O que tens de guardar é só o conjunto de visitados." },
    { t: 'h', text: 'Porque a BFS dá distâncias mínimas' },
    { t: 'p', text: "O argumento é um invariante sobre a fila: em qualquer momento, os nós na fila têm distâncias **não decrescentes** e que diferem no máximo em 1 (primeiro os de distância `d`, depois os de `d+1`). Quando um nó `v` é descoberto a partir de `u`, recebe `dist[u] + 1`; se existisse um caminho mais curto até `v`, o seu penúltimo nó teria distância menor que `u`, teria saído da fila antes, e teria descoberto `v` primeiro. Por isso a primeira vez que um nó é alcançado é já pela distância mínima, e marcar ao enfileirar é correcto." },
    { t: 'p', text: "Para devolver o caminho e não só a distância, guarda de onde vieste: `prev[v] = u` no momento em que `v` é enfileirado. O caminho reconstrói-se do destino para a origem." },
    { t: 'code', title: 'Reconstruir o caminho a partir de prev[]', code: `List<Integer> path(int[] prev, int target) {      // prev[origem] = -1
    var p = new ArrayDeque<Integer>();
    for (int v = target; v != -1; v = prev[v]) p.addFirst(v);
    return List.copyOf(p);
}` },
    { t: 'h', text: 'DFS: três cores e tipos de aresta' },
    { t: 'p', text: "Durante uma DFS, cada nó passa por três estados: **branco** (por visitar), **cinzento** (visita em curso: está na pilha de recursão) e **preto** (terminado, com todos os descendentes explorados). Num grafo dirigido, encontrar uma aresta para um nó **cinzento** significa que voltaste a um antepassado: é uma aresta de retorno e prova um ciclo. Uma aresta para um nó preto não prova nada: é apenas outro caminho para uma zona já explorada. Por isso um simples `boolean visited` não chega para detectar ciclos em grafos dirigidos." },
    { t: 'code', title: 'Ciclo em grafo dirigido com três cores', code: `// 0 = branco, 1 = cinzento (na pilha), 2 = preto (terminado)
boolean hasCycle(List<List<Integer>> adj, int u, int[] color) {
    color[u] = 1;
    for (int v : adj.get(u)) {
        if (color[v] == 1) return true;                          // aresta de retorno
        if (color[v] == 0 && hasCycle(adj, v, color)) return true;
    }
    color[u] = 2;
    return false;
}
// chamar para cada nó ainda branco: o grafo pode não ser conexo` },
    { t: 'list', items: [
      "**Pós-ordem invertida = ordem topológica.** Um nó fica preto depois de todos os seus sucessores; inverter a ordem de término coloca cada nó antes daquilo que depende dele. É a alternativa a Kahn.",
      "**Grafo não dirigido**: a aresta de volta ao pai não conta como ciclo. Passa o pai como parâmetro e ignora-o (com atenção a arestas paralelas).",
      "**Tempos de entrada e saída** (`tin`, `tout`): `u` é antepassado de `v` na árvore da DFS se e só se `tin[u] <= tin[v]` e `tout[v] <= tout[u]`. É a base de pontes, pontos de articulação e componentes fortemente conexas (módulo de grafos avançados).",
    ] },
    { t: 'callout', tone: 'trap', title: 'DFS iterativa não é BFS com pilha', text: "Trocar a fila por uma pilha dá um percurso em profundidade, mas a ordem de visita e o momento de marcação mudam: se marcares ao empilhar, a ordem deixa de ser a da DFS recursiva; para a reproduzir, marca ao **desempilhar** e ignora o que já estiver marcado. Para contar componentes ou inundar uma grelha tanto faz; para ordenação topológica ou tempos de saída, não." },
    { t: 'h', text: 'Variantes de BFS que aparecem sempre' },
    { t: 'list', items: [
      "**BFS multi-origem**: enfileirar todas as origens com distância 0 antes de começar. Dá, numa só passagem O(V+E), a distância de cada nó à origem **mais próxima** (por exemplo, de cada bairro ao armazém mais perto). Correr uma BFS por origem custaria O(k·(V+E)).",
      "**BFS por camadas**: guardar o tamanho da fila no início de cada ronda e processar exactamente esse número de nós. Cada ronda é um nível: serve para «número mínimo de passos» e para percursos por nível em árvores.",
      "**BFS em espaço de estados**: o nó não é a posição, é `(posição, estado extra)`, por exemplo (célula, chaves apanhadas) ou (nó, combustível restante). O conjunto de visitados tem de incluir o estado completo.",
      "**BFS bidireccional**: avançar da origem e do destino em simultâneo e parar quando as fronteiras se tocam. Com factor de ramificação `b` e distância `d`, explora da ordem de `b^(d/2)` nós por lado em vez de `b^d`.",
      "**Bipartição**: colorir por camadas com duas cores; se uma aresta ligar dois nós da mesma cor, há um ciclo ímpar e o grafo não é bipartido.",
    ] },
    { t: 'complexity', title: 'Que percurso para que pergunta', head: ['Pergunta', 'Percurso', 'Custo', 'Nota'], rows: [
      { op: 'Caminho mais curto sem pesos', avg: 'BFS', worst: 'O(V+E)', note: 'DFS não dá mínimos' },
      { op: 'Alcançabilidade / componentes', avg: 'BFS ou DFS', worst: 'O(V+E)', note: 'Union-Find se as arestas chegam ao longo do tempo' },
      { op: 'Ciclo em grafo dirigido', avg: 'DFS três cores ou Kahn', worst: 'O(V+E)', note: '' },
      { op: 'Ordem topológica', avg: 'Kahn ou pós-ordem da DFS', worst: 'O(V+E)', note: 'só existe em DAG' },
      { op: 'Distância à origem mais próxima', avg: 'BFS multi-origem', worst: 'O(V+E)', note: 'uma só passagem' },
    ] },
    { t: 'usecase', title: 'Zonas de entrega ligadas por estradas', context: 'O Pede Aqui quer saber que bairros de Maputo e Matola estão ligados por estradas transitáveis na época das chuvas.', problem: 'Algumas estradas ficam cortadas; é preciso recalcular que zonas continuam acessíveis aos mesmos armazéns.', solution: 'Grafo de bairros (nós) e estradas abertas (arestas); BFS a partir do armazém dá as zonas alcançáveis e a distância em saltos. Para recalcular com cortes frequentes, usar Union-Find (módulo 12) para componentes.', rejected: ['Calcular distâncias com Dijkstra para tudo: desnecessário se só interessa a alcançabilidade.', 'Matriz de adjacência: 300 bairros caberia, mas a lista é mais simples de actualizar com cortes.'] },
    { t: 'interview', level: 'Médio', title: 'Número de ilhas', statement: 'Dada uma grelha de `\'1\'` (terra) e `\'0\'` (água), conta as ilhas (terra ligada na horizontal/vertical).', steps: [
      { title: 'Ver o grafo escondido', text: "Cada célula `'1'` é um nó; vizinhos de cima/baixo/esquerda/direita são arestas. Contar ilhas = contar **componentes ligadas**." },
      { title: 'Estratégia', text: "Percorrer a grelha; ao encontrar `'1'` ainda não visitado, incrementar o contador e **inundar** toda a componente, marcando as células como visitadas." },
      { title: 'Marcar visitadas sem memória extra', text: "Reescrever `'1'` para `'0'` ao visitar. Se o chamador não aceitar mutação, usa `boolean[][] visited` (O(M·N) espaço) ou copia a grelha." },
      { title: 'DFS iterativa', text: "Numa grelha 1000×1000 de terra, a DFS recursiva tem profundidade até 10^6 e rebenta a pilha; usa pilha explícita (ou BFS).", ref: 'Graphs.numIslands' },
      { title: 'Alternativa', text: "Union-Find: unir células vizinhas de terra e contar as componentes. Vantajoso se a grelha mudar com o tempo (terra adicionada)." },
    ], complexity: 'O(M·N) tempo (cada célula é visitada uma vez), O(M·N) espaço no pior caso (pilha/fila).', followups: ['E com ligações diagonais? (8 direcções)', 'Ilhas que vão sendo adicionadas online? (Union-Find incremental)'] },
    { t: 'interview', level: 'Médio', title: 'Calendário de cursos (existe ordem válida?)', statement: 'Tens `n` tarefas e pares `[a, b]` que significam «a antes de b». Existe uma ordem que respeite todos os pares? Se sim, devolve-a.', steps: [
      { title: 'Modelar', text: "Grafo dirigido com aresta `a → b`. Há ordem válida se e só se o grafo for **acíclico**." },
      { title: 'Detectar ciclo e ordenar numa só passagem', text: "Kahn: calcular grau de entrada, começar pelos nós de grau 0, remover arestas. Se processaste todos os `n` nós, há ordem; senão há ciclo." },
      { title: 'Alternativa com DFS', text: "DFS com três cores (branco/cinzento/preto): encontrar cinzento = ciclo. A ordem sai da pós-ordem invertida. Mais código, mesma complexidade." },
      { title: 'Código', text: 'Devolve lista vazia se houver ciclo.', ref: 'Graphs.topo' },
    ], complexity: 'O(V+E) tempo e espaço.', followups: ['Como devolver todas as ordens possíveis? (backtracking sobre os de grau 0)', 'Qual a ordem lexicograficamente menor? (PriorityQueue em vez de fila)'] },
    { t: 'interview', level: 'Médio', title: 'Minutos até a avaria chegar a toda a grelha (BFS multi-origem)', statement: 'Numa grelha, `0` é vazio, `1` é uma célula sã e `2` uma célula afectada. A cada minuto, cada célula afectada contamina as vizinhas sãs (cima, baixo, esquerda, direita). Quantos minutos até não restar nenhuma sã? Devolve -1 se for impossível.', steps: [
      { title: 'Reconhecer o padrão', text: "A contaminação avança **uma camada por minuto** a partir de **várias** origens ao mesmo tempo. É a definição de BFS multi-origem: a resposta é a maior distância de uma célula sã à célula afectada mais próxima." },
      { title: 'Porque não uma BFS por origem', text: "Correr uma BFS a partir de cada célula afectada e tomar o mínimo por célula custa O(k · M · N). Enfileirar todas as origens no início dá o mesmo resultado numa só passagem, porque a fila mistura as frentes pela ordem certa." },
      { title: 'Contar camadas', text: "Processar a fila por rondas: o tamanho da fila no início da ronda é o número de células dessa camada. Cada ronda que contamina alguém é um minuto." },
      { title: 'Saber quando parar e quando é impossível', text: "Contar as células sãs no início. Parar quando o contador chega a 0 (evita contar um minuto a mais na última ronda vazia). Se a fila esvaziar com sãs por contaminar, estão isoladas: -1.", code: `int minutes(int[][] g) {
    int rows = g.length, cols = g[0].length, fresh = 0, t = 0;
    var q = new ArrayDeque<int[]>();
    for (int r = 0; r < rows; r++)
        for (int c = 0; c < cols; c++) {
            if (g[r][c] == 2) q.add(new int[]{r, c});
            else if (g[r][c] == 1) fresh++;
        }
    int[][] dirs = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
    while (!q.isEmpty() && fresh > 0) {
        t++;
        for (int k = q.size(); k > 0; k--) {           // uma camada = um minuto
            int[] cur = q.poll();
            for (int[] d : dirs) {
                int r = cur[0] + d[0], c = cur[1] + d[1];
                if (r < 0 || c < 0 || r >= rows || c >= cols || g[r][c] != 1) continue;
                g[r][c] = 2; fresh--;                   // marcar ao enfileirar
                q.add(new int[]{r, c});
            }
        }
    }
    return fresh == 0 ? t : -1;
}` },
      { title: 'Casos limite', text: "Nenhuma célula sã: 0 minutos (o ciclo nem arranca). Nenhuma afectada mas há sãs: -1. Grelha 1×1." },
    ], complexity: 'O(M·N) tempo e espaço: cada célula entra na fila no máximo uma vez.', followups: ['E a distância de cada célula ao armazém mais próximo? (a mesma BFS, guardando a distância por célula)', 'E se algumas células demorarem mais a contaminar? (pesos diferentes: Dijkstra multi-origem)'] },
    { t: 'quiz', questions: [
      { q: 'Qual a complexidade de BFS com lista de adjacência?', options: ['O(V²)', 'O(V+E)', 'O(E log V)', 'O(V log V)'], answer: 1, why: 'Cada nó entra na fila uma vez e cada aresta é examinada uma vez (duas, se não dirigido).' },
      { q: 'BFS devolve o caminho mais curto em…', options: ['grafos com pesos positivos', 'qualquer grafo', 'grafos não pesados, em nº de arestas', 'só árvores'], answer: 2, why: 'Visita por camadas de distância crescente. Com pesos diferentes, usa Dijkstra.' },
      { q: 'O que significa sobrarem nós no fim do algoritmo de Kahn?', options: ['Há nós isolados', 'Existe pelo menos um ciclo', 'O grafo é não dirigido', 'Erro de implementação'], answer: 1, why: 'Os nós num ciclo nunca chegam a grau de entrada 0.' },
      { q: 'Numa DFS sobre um grafo dirigido encontras uma aresta para um nó «cinzento» (ainda na pilha de recursão). O que concluis?', options: ['Nada: é só um nó já visitado', 'Existe um ciclo', 'O grafo é bipartido', 'A ordem topológica está completa'], answer: 1, why: 'Cinzento significa antepassado na recursão em curso: a aresta fecha um caminho de volta a ele. Uma aresta para um nó preto não prova ciclo.' },
      { q: 'Tens 12 armazéns e queres, para cada bairro, a distância em saltos ao armazém mais próximo. Qual a forma mais eficiente?', options: ['12 BFS, uma por armazém, e tomar o mínimo', 'Uma BFS com os 12 armazéns enfileirados à distância 0', 'DFS a partir de cada bairro', 'Ordenação topológica'], answer: 1, why: 'A BFS multi-origem faz uma única passagem O(V+E); as frentes expandem em simultâneo e cada nó é alcançado primeiro pela origem mais próxima.' },
    ] },
    { t: 'sources', items: [
      { label: 'Tarjan (1972), Depth-First Search and Linear Graph Algorithms', url: 'https://epubs.siam.org/doi/10.1137/0201010' },
      { label: 'CP-Algorithms: Breadth-first search', url: 'https://cp-algorithms.com/graph/breadth-first-search.html' },
      { label: 'Sedgewick & Wayne, 4. Graphs', url: 'https://algs4.cs.princeton.edu/40graphs/' },
      { label: 'Kahn (1962), Topological sorting of large networks', url: 'https://dl.acm.org/doi/10.1145/368996.369025' },
      { label: 'CLRS, Cap. 20, Elementary Graph Algorithms', url: 'https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/' },
    ] },
  ],
}
