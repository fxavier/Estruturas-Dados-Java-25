import type { Module } from '../types'
export const m12: Module = {
  id: 'union-find', part: 'Parte 4 · Grafos', title: 'Union-Find (conjuntos disjuntos) e Kruskal', icon: '🧩', minutes: 45,
  summary: 'Union by rank, compressão de caminho, componentes dinâmicas e árvore de cobertura mínima.',
  blocks: [
    { t: 'p', text: "O **Union-Find** (Disjoint Set Union) mantém uma partição de elementos em conjuntos e responde a duas operações: `find(x)` devolve o representante do conjunto de `x`; `union(a, b)` junta os conjuntos. Cada conjunto é uma árvore apontando para a raiz através de um array `parent`." },
    { t: 'viz', title: 'Unions e compressão de caminho', caption: 'A floresta mostra os conjuntos; o array parent[] e rank[] mostram o estado. Repara na compressão quando find percorre um caminho comprido.', variants: [{ label: 'Union-Find', kind: 'unionfind' }] },
    { t: 'src', ref: 'UnionFind.find', title: 'find com path halving e union by rank' },
    { t: 'p', text: "Duas optimizações combinadas dão custo amortizado de O(α(n)) por operação, em que α é o inverso da função de Ackermann e é ≤ 4 para qualquer n realista: na prática, constante. (**Union by rank**: pendurar a árvore mais baixa na mais alta. **Compressão**: tornar os nós visitados filhos directos da raiz.)" },
    { t: 'complexity', rows: [
      { op: 'Sem optimizações', avg: 'O(n)', worst: 'O(n)', note: 'degenera em lista' },
      { op: 'Só union by rank', avg: 'O(log n)', worst: 'O(log n)' },
      { op: 'Rank + compressão', avg: 'O(α(n))', worst: 'O(α(n))', note: 'amortizado' },
    ] },
    { t: 'callout', tone: 'trap', title: 'Não suporta remoções', text: "Separar um elemento do seu conjunto (ou desfazer uma união) não é suportado. Para «ligações que também se cortam» (conectividade dinâmica) são precisas estruturas mais complexas (link-cut trees ou processamento offline por divisão e conquista com rollback)." },
    { t: 'h', text: 'Kruskal: árvore de cobertura mínima' },
    { t: 'p', text: "Ordena as arestas por peso e adiciona cada uma se ligar duas componentes distintas (senão fecharia um ciclo). Termina com V−1 arestas escolhidas. Custo dominado pela ordenação: O(E log E)." },
    { t: 'src', ref: 'Graphs.kruskal', title: 'Kruskal com Union-Find' },
    { t: 'h', text: 'Porque as optimizações funcionam' },
    { t: 'p', text: "**Union by rank dá altura logarítmica.** Invariante: uma raiz de rank `r` tem pelo menos `2^r` nós na sua árvore. Prova por indução: o rank só sobe (de `r` para `r+1`) quando se unem duas raízes com o **mesmo** rank `r`, cada uma com pelo menos `2^r` nós; a árvore resultante tem pelo menos `2^(r+1)`. Como não há mais de `n` nós, o rank nunca passa de `log₂ n`, e sem compressão o rank é exactamente a altura. Logo `find` é O(log n) só com esta regra." },
    { t: 'p', text: "**A compressão paga-se a si própria.** Um `find` caro (caminho comprido) deixa esse caminho mais curto para todas as chamadas seguintes: o trabalho feito é investimento, não desperdício. É uma análise amortizada como a do `ArrayList` (módulo 1), mas a conta é muito mais subtil; o resultado de Tarjan é que `m` operações sobre `n` elementos custam O(m · α(n)). Com compressão, o `rank` deixa de ser a altura real e passa a ser apenas um limite superior, o que não prejudica nada." },
    { t: 'callout', tone: 'info', title: 'Rank ou tamanho?', text: "**Union by size** (pendurar a árvore com menos nós na que tem mais) dá as mesmas garantias e guarda uma informação mais útil: o tamanho de cada componente fica disponível em `size[find(x)]`. Em entrevista, se o problema pede «tamanho do maior grupo», escolhe size logo de início." },
    { t: 'h', text: 'Três formas de comprimir o caminho' },
    { t: 'code', title: 'Compressão total (recursiva) e path halving (iterativa)', code: `int find(int x) {                        // compressão total: tudo passa a apontar para a raiz
    if (parent[x] != x) parent[x] = find(parent[x]);
    return parent[x];
}

int findHalving(int x) {                 // path halving: cada nó visitado salta para o avô
    while (parent[x] != x) {
        parent[x] = parent[parent[x]];
        x = parent[x];
    }
    return x;
}` },
    { t: 'list', items: [
      "**Compressão total**: duas passagens (subir até à raiz, voltar a religar). A versão recursiva é a mais curta, mas numa árvore degenerada pode ter profundidade O(n) antes da primeira compressão; com union by rank isso não acontece (altura ≤ log₂ n).",
      "**Path halving** (a do laboratório): uma só passagem, sem recursão nem pilha; encurta o caminho para metade em cada `find`.",
      "**Path splitting**: como o halving, mas todos os nós do caminho passam a apontar para o avô.",
      "As três, combinadas com rank ou size, têm o mesmo limite O(α(n)) amortizado. A escolha é de simplicidade e constantes, não de ordem de grandeza.",
    ] },
    { t: 'h', text: 'Extensões que aparecem em problemas reais' },
    { t: 'list', items: [
      "**Contador de componentes**: começar em `n` e decrementar em cada `union` que devolve `true`. Responde a «quantos grupos há agora?» em O(1).",
      "**Chaves que não são inteiros**: um `HashMap<String, Integer>` atribui um id denso a cada chave (email, nome de bairro) na primeira vez que aparece.",
      "**Grelhas**: a célula `(r, c)` tem id `r * colunas + c`. Unir com os vizinhos de cima e da esquerda chega para cobrir todas as adjacências.",
      "**Union-Find com pesos**: cada nó guarda uma relação com o pai (diferença, razão, paridade). Permite responder a «quanto é a/c sabendo a/b e b/c?» ou verificar se um grafo é bipartido à medida que as arestas chegam.",
      "**Rollback**: sem compressão de caminho, só com union by rank, cada `union` altera duas posições e pode ser desfeito a partir de uma pilha. É a peça que permite conectividade dinâmica **offline** (processar remoções por divisão e conquista no tempo). O preço: `find` passa a O(log n).",
    ] },
    { t: 'callout', tone: 'trap', title: 'Comparar pais em vez de raízes', text: "`parent[a] == parent[b]` **não** testa se estão no mesmo conjunto: só as raízes são representantes. Compara sempre `find(a) == find(b)`. O mesmo vale para agrupar no fim: agrupa por `find(i)`, não por `parent[i]`." },
    { t: 'h', text: 'Union-Find, BFS ou DFS?' },
    { t: 'complexity', title: 'Conectividade: escolher a ferramenta', head: ['Situação', 'Ferramenta', 'Custo', 'Nota'], rows: [
      { op: 'Grafo fixo, uma pergunta', avg: 'BFS/DFS', worst: 'O(V+E)', note: 'mais simples; dá também o caminho' },
      { op: 'Arestas a chegar, perguntas pelo meio', avg: 'Union-Find', worst: 'O(α(n)) por operação', note: 'BFS por pergunta seria O(V+E) de cada vez' },
      { op: 'Preciso do caminho entre dois nós', avg: 'BFS/DFS', worst: 'O(V+E)', note: 'Union-Find só diz «sim/não»' },
      { op: 'Arestas também são removidas', avg: 'nenhum dos dois directamente', worst: '—', note: 'offline com rollback, ou processar ao contrário (remoções viram adições)' },
    ] },
    { t: 'callout', tone: 'tip', title: 'Truque: inverter o tempo', text: "Se o problema só **remove** arestas (estradas que vão sendo cortadas) e as perguntas são conhecidas de antemão, processa do fim para o início: as remoções tornam-se adições, e o Union-Find simples resolve." },
    { t: 'h', text: 'Kruskal: porque o guloso está certo' },
    { t: 'p', text: "A justificação é a **propriedade do corte**: para qualquer divisão dos nós em dois grupos, a aresta mais leve que atravessa a divisão pertence a alguma árvore de cobertura mínima. Quando Kruskal aceita uma aresta `(u, v)`, ela é a mais leve ainda não processada e liga duas componentes distintas; logo é a mais leve a atravessar o corte entre a componente de `u` e o resto. Uma aresta rejeitada fecharia um ciclo em que ela é a mais pesada, e a aresta mais pesada de um ciclo nunca é necessária." },
    { t: 'list', items: [
      "**Kruskal**: O(E log E), dominado pela ordenação. Natural quando já tens a lista de arestas e o grafo é esparso.",
      "**Prim** com heap: O(E log V), cresce uma única árvore a partir de um nó; natural com lista de adjacência e melhor em grafos densos (módulo de grafos avançados).",
      "Se os pesos forem todos distintos, a árvore mínima é **única**; com empates pode haver várias, todas com o mesmo custo total.",
      "Parar o Kruskal quando restam `k` componentes dá um **clustering** em `k` grupos que maximiza a distância mínima entre grupos (single-linkage).",
    ] },
    { t: 'usecase', title: 'Rede de pontos de recolha com custo mínimo', context: 'O Pede Aqui quer ligar 40 pontos de recolha em Maputo com a rede de ciclovias/estradas de serviço de menor custo total, de modo que todos fiquem acessíveis entre si.', problem: 'Escolher que ligações construir ou contratar para minimizar o custo total mantendo a rede ligada.', solution: 'MST com Kruskal sobre os custos estimados das arestas candidatas. Se alguma ligação for obrigatória, unir-se-ia primeiro (union) antes de processar as restantes arestas ordenadas.', rejected: ['Dijkstra a partir de um ponto: dá caminhos mínimos a um destino, não a rede mais barata.', 'Prim: equivalente em resultado; Kruskal é mais simples com lista de arestas e Union-Find.'] },
    { t: 'callout', tone: 'real', title: 'Mundo real', text: "Segmentação de imagem (agrupar pixéis similares), percolação, detecção de ciclos em grafos não dirigidos, equivalência de variáveis em compiladores (inferência de tipos unificando), clustering hierárquico (single-linkage), e redes: «estes dois nós já estão ligados?»." },
    { t: 'interview', level: 'Médio', title: 'Conexão redundante', statement: 'Tens uma árvore de `n` nós (arestas `edges`) a que foi acrescentada uma aresta extra. Devolve a aresta que, se removida, deixa de haver ciclo (a última da lista, se houver várias possíveis).', steps: [
      { title: 'Ideia', text: "Numa árvore, ligar dois nós já ligados cria um ciclo. Percorrendo as arestas por ordem, a aresta redundante é a primeira cujos extremos **já estão na mesma componente**." },
      { title: 'Estrutura certa', text: "Preciso de «já estão ligados?» e «ligar» muitas vezes: Union-Find. DFS por aresta seria O(n²) no total." },
      { title: 'Código', text: '`union` devolve `false` quando os dois já pertencem ao mesmo conjunto.', ref: 'Graphs.redundantConnection' },
      { title: 'Variante dirigida', text: "Se o grafo for dirigido, aparecem dois casos (nó com dois pais, ciclo); exige mais cuidado e a solução não é só Union-Find simples." },
    ], complexity: 'O(n · α(n)) ≈ O(n) tempo, O(n) espaço.', followups: ['Como contar componentes depois de cada aresta? (decrementar `components` em cada união bem sucedida)', 'E Contas fundidas por email (accounts merge)? (união por email partilhado, depois agrupar por raiz)'] },
    { t: 'interview', level: 'Médio', title: 'Fundir contas pelo email', statement: 'Cada conta é uma lista `[nome, email1, email2, …]`. Duas contas pertencem à mesma pessoa se partilharem pelo menos um email (o nome sozinho não chega: há homónimos). Devolve as contas fundidas, com os emails ordenados.', steps: [
      { title: 'Ver as componentes', text: "«Partilha um email» é uma relação que se propaga: se A partilha com B e B com C, as três são a mesma pessoa. Isso são **componentes ligadas** num grafo em que os nós são contas." },
      { title: 'Não comparar todos os pares', text: "Comparar cada par de contas é O(n² · emails). Em vez disso, um mapa `email → primeira conta que o usou`: quando um email reaparece noutra conta, une-se as duas. Uma passagem pelos emails chega." },
      { title: 'Agrupar pela raiz', text: "No fim, cada email vai para o grupo de `find(conta)`. Agrupar por `find`, nunca pelo índice original da conta." },
      { title: 'Código', text: "Usa o `UnionFind` do laboratório; `TreeSet` trata da ordenação e dos repetidos.", code: `List<List<String>> merge(List<List<String>> accounts) {
    var uf = new UnionFind(accounts.size());
    var owner = new HashMap<String, Integer>();            // email -> primeira conta que o viu
    for (int i = 0; i < accounts.size(); i++) {
        var acc = accounts.get(i);
        for (String email : acc.subList(1, acc.size())) {
            Integer j = owner.putIfAbsent(email, i);
            if (j != null) uf.union(i, j);
        }
    }
    var groups = new HashMap<Integer, TreeSet<String>>();  // raiz -> emails ordenados
    owner.forEach((email, i) ->
        groups.computeIfAbsent(uf.find(i), r -> new TreeSet<>()).add(email));
    var out = new ArrayList<List<String>>();
    groups.forEach((root, emails) -> {
        var row = new ArrayList<String>();
        row.add(accounts.get(root).get(0));                // nome
        row.addAll(emails);
        out.add(row);
    });
    return out;
}` },
      { title: 'Alternativa', text: "Grafo de emails (ligar os emails da mesma conta) e DFS por componente. Mesma complexidade; o Union-Find evita construir o grafo explicitamente." },
    ], complexity: 'O(E · α(n)) para as uniões mais O(E log E) para ordenar os emails, com E o total de emails; espaço O(E).', followups: ['E se as contas chegarem em fluxo contínuo? (o Union-Find já é incremental; manter o mapa de emails)', 'E se um utilizador pedir para separar contas? (remoção: não suportado; reconstruir a componente afectada)'] },
    { t: 'quiz', questions: [
      { q: 'O que garante O(α(n)) amortizado?', options: ['Só ordenar os elementos', 'Union by rank e compressão de caminho em conjunto', 'Usar `HashMap`', 'Fazer `find` recursivo'], answer: 1, why: 'Cada uma isolada dá O(log n); juntas dão o limite quase constante de Tarjan.' },
      { q: 'No Kruskal, quando se descarta uma aresta?', options: ['Quando o peso é par', 'Quando os extremos já estão na mesma componente', 'Quando é a maior', 'Quando o grau passa de 2'], answer: 1, why: 'Aceitá-la fecharia um ciclo, e uma árvore de cobertura não tem ciclos.' },
      { q: 'Com union by rank (sem compressão), quantos nós tem, no mínimo, uma árvore cuja raiz tem rank 5?', options: ['5', '10', '32', '25'], answer: 2, why: 'O rank só sobe ao unir duas raízes do mesmo rank, o que duplica o mínimo de nós: 2^5 = 32. É daqui que vem a altura ≤ log₂ n.' },
      { q: 'Estradas vão sendo **cortadas** uma a uma e queres saber, depois de cada corte, quantas zonas isoladas existem. As operações são todas conhecidas de antemão. Qual a abordagem?', options: ['Union-Find com remoção directa', 'Processar os cortes do fim para o início, como adições, com Union-Find', 'BFS depois de cada corte é a única opção', 'Kruskal'], answer: 1, why: 'Union-Find não remove, mas invertendo o tempo cada corte vira uma união. As respostas saem pela ordem inversa.' },
    ] },
    { t: 'sources', items: [
      { label: 'CP-Algorithms: Disjoint Set Union (variantes, pesos, rollback)', url: 'https://cp-algorithms.com/data_structures/disjoint_set_union.html' },
      { label: 'Kruskal (1956), On the shortest spanning subtree of a graph and the traveling salesman problem', url: 'https://www.ams.org/journals/proc/1956-007-01/S0002-9939-1956-0078686-7/' },
      { label: 'Tarjan (1975), Efficiency of a Good But Not Linear Set Union Algorithm', url: 'https://dl.acm.org/doi/10.1145/321879.321884' },
      { label: 'Sedgewick & Wayne, 1.5 Union-Find', url: 'https://algs4.cs.princeton.edu/15uf/' },
      { label: 'Sedgewick & Wayne, 4.3 Minimum Spanning Trees', url: 'https://algs4.cs.princeton.edu/43mst/' },
    ] },
  ],
}
