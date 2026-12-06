import type { Module } from '../types'
export const m28: Module = {
  id: 'dp-avancada', part: 'Parte 6 · Paradigmas e entrevista', title: 'DP avançada: grelhas, partição, segmentação e bitmask', icon: '🧩', minutes: 65,
  summary: 'Padrões de estado recorrentes: linear com exclusão, grelha, subset-sum, prefixo e máscara de subconjuntos (TSP).',
  blocks: [
    { t: 'p', text: "Depois da receita do módulo de DP, o que ajuda é reconhecer **famílias de estado**. Cada exercício abaixo é uma delas." },
    { t: 'h', text: 'Linear com exclusão: house robber' },
    { t: 'p', text: "Não podes escolher elementos adjacentes. Estado: melhor valor se levamos / se saltamos o actual. Só dependes dos dois anteriores, logo O(1) de espaço." },
    { t: 'src', ref: 'AdvancedDp.rob', title: 'House Robber com duas variáveis' },
    { t: 'h', text: 'Grelha: caminhos com obstáculos' },
    { t: 'src', ref: 'AdvancedDp.uniquePaths', title: 'Caminhos numa grelha com um vector' },
    { t: 'h', text: 'Subset-sum: partição em dois' },
    { t: 'src', ref: 'AdvancedDp.canPartition', title: 'Partição de soma igual' },
    { t: 'callout', tone: 'trap', title: 'Direcção do laço', text: "Tal como na mochila 0/1, o laço da soma percorre-se de trás para a frente. Para frente, o mesmo elemento seria usado várias vezes (mochila ilimitada)." },
    { t: 'h', text: 'Prefixo: segmentação de palavras' },
    { t: 'src', ref: 'AdvancedDp.wordBreak', title: 'Word Break' },
    { t: 'h', text: 'Máscara de subconjuntos: caixeiro-viajante' },
    { t: 'p', text: "Quando o estado precisa de «que elementos já usei», uma máscara de bits codifica o conjunto. `dp[máscara][último]` = custo mínimo de visitar exactamente as cidades da máscara terminando em `último`. Reduz `n!` para `2ⁿ·n²`, o que torna n≈20 viável." },
    { t: 'src', ref: 'AdvancedDp.tsp', title: 'Held-Karp (TSP exacto)' },
    { t: 'complexity', rows: [
      { op: 'House Robber', avg: 'O(n)', worst: 'O(n)', note: 'O(1) de espaço' },
      { op: 'Grelha m×n', avg: 'O(m·n)', worst: 'O(m·n)', note: 'espaço O(n)' },
      { op: 'Partição / subset-sum', avg: 'O(n·S)', worst: 'O(n·S)', note: 'pseudo-polinomial; S = soma/2' },
      { op: 'Word Break', avg: 'O(n²·L)', worst: 'O(n²·L)', note: 'L = custo de hash da substring' },
      { op: 'TSP (Held-Karp)', avg: 'O(2ⁿ·n²)', worst: 'O(2ⁿ·n²)', note: 'espaço O(2ⁿ·n); n ≤ ~20' },
    ] },
    { t: 'h', text: 'Como se escolhe o estado' },
    { t: 'p', text: "A pergunta que define o estado é sempre a mesma: **o que preciso de saber do passado para decidir o futuro, e nada mais?** Tudo o que não influencia as decisões seguintes fica fora do estado; é isso que colapsa um número exponencial de histórias num número polinomial de estados." },
    { t: 'list', items: [
      "**House robber**: do passado só importa se levei o elemento anterior. Dois estados por posição.",
      "**Grelha**: só importa a célula onde estou; o caminho até lá é irrelevante para os caminhos a partir dela.",
      "**Subset-sum**: só importa a soma acumulada, não que elementos a formaram.",
      "**Word break**: só importa até que posição o texto já foi segmentado.",
      "**TSP**: importa o **conjunto** visitado e a cidade actual; a ordem das visitas anteriores não. Como o conjunto faz parte do estado, o número de estados é exponencial, mas muito menor do que n!.",
    ] },
    { t: 'callout', tone: 'tip', title: 'Teste rápido ao estado', text: "Dois caminhos diferentes que chegam ao mesmo estado têm de ter **exactamente o mesmo futuro possível**. Se consegues imaginar dois passados com o mesmo estado mas opções futuras diferentes, falta uma dimensão. Se duas dimensões se determinam uma à outra, uma está a mais." },
    { t: 'h', text: 'Porque estes exemplos estão certos (e onde partem)' },
    { t: 'list', items: [
      "**Grelha**: `dp[c]` antes da actualização é o valor da célula de cima; `dp[c - 1]` já actualizado é a da esquerda. Um vector chega porque cada linha só depende da anterior. O número de caminhos cresce depressa: numa grelha livre é o binomial C(m+n−2, m−1), que ultrapassa `int` em grelhas pequenas e `long` um pouco depois; por isso o laboratório usa `long` e os enunciados costumam pedir o resultado módulo um primo.",
      "**Subset-sum é pseudo-polinomial**: O(n·S) é polinomial no **valor** de S, mas exponencial no número de bits de S. O problema é NP-completo; a DP só é viável porque as somas dos enunciados são pequenas. Com somas na ordem de 10¹², esta tabela não existe.",
      "**Word break**: o `substring` de Java copia os caracteres (desde o Java 7u6) e o `hashCode` percorre-os, por isso cada teste custa O(L). Limitar `j` a `i − comprimento máximo de palavra` corta o ciclo interior; uma trie do dicionário (módulo de trie) percorrida a partir de cada posição evita criar substrings.",
      "**Held-Karp**: `int[1 << n][n]` são 2ⁿ arrays pequenos, cada um com cabeçalho de objecto. Um único array plano indexado por `mask * n + last` gasta 4 bytes por estado (para n = 20, cerca de 80 MB) e tem melhor localidade.",
    ] },
    { t: 'code', title: 'Subset-sum com bits: uma operação por elemento', code: `// bit s ligado = a soma s é alcançável. Deslocar x posições acrescenta x a todas as somas de uma vez.
boolean canPartition(int[] a) {
    int total = Arrays.stream(a).sum();
    if ((total & 1) == 1) return false;
    BigInteger bits = BigInteger.ONE;                 // só a soma 0
    for (int x : a) bits = bits.or(bits.shiftLeft(x));
    return bits.testBit(total / 2);
}` },
    { t: 'p', text: "A complexidade assintótica não muda, mas cada operação trata 64 somas por palavra de máquina. O `java.util.BitSet` não tem deslocamento, por isso usa-se `BigInteger` (imutável, aloca por operação) ou um `long[]` com deslocamento manual quando o desempenho importa." },
    { t: 'h', text: 'Top-down ou bottom-up' },
    { t: 'list', items: [
      "**Top-down** (recursão + memo): escreve-se directamente a partir da recorrência e só visita os estados alcançáveis, o que ajuda quando a maior parte da tabela nunca é usada. Custa a profundidade da recursão e, com `HashMap<Long, Integer>`, boxing em cada acesso.",
      "**Bottom-up** (tabela): sem recursão, ciclos simples, permite **comprimir o espaço** (uma linha, duas variáveis). Exige descobrir uma ordem de preenchimento em que as dependências já estão calculadas.",
      "**Em Java**: memo em array (`int[]` com -1 como «por calcular», ou `Integer[]` com `null`) é muito mais barato do que em `HashMap`. Recursão com profundidade na ordem de 10⁴ ou mais arrisca `StackOverflowError` com o tamanho de pilha por omissão.",
    ] },
    { t: 'h', text: 'Mais duas famílias: intervalos e submáscaras' },
    { t: 'p', text: "**DP de intervalos**: o estado é um par `(i, j)` que delimita um troço, e a resposta de um troço depende de troços **mais curtos** dentro dele. A ordem de preenchimento é por comprimento crescente (ou `i` a descer e `j` a subir). Exemplos: maior subsequência palindrómica (exercício abaixo), parentização óptima de um produto de matrizes, rebentar balões." },
    { t: 'p', text: "**Submáscaras**: quando a transição escolhe um **subconjunto** do que resta (formar equipas, agrupar encomendas por viagem), itera-se sobre as submáscaras de uma máscara. A soma sobre todas as máscaras é 3ⁿ, não 4ⁿ: cada elemento está fora da máscara, na máscara mas fora da submáscara, ou nas duas." },
    { t: 'code', title: 'Enumerar todas as submáscaras não vazias de mask', code: `for (int sub = mask; sub > 0; sub = (sub - 1) & mask) {
    // sub é um subconjunto não vazio de mask; mask ^ sub é o resto
}` },
    { t: 'h', text: 'Reconstruir a solução' },
    { t: 'p', text: "A tabela dá o **valor** óptimo. Para obter a solução (que itens, que caminho, que ordem), ou guardas o predecessor de cada estado, ou recuas a partir do estado final verificando que transição produziu o valor. A compressão de espaço destrói essa informação: com um só vector não se reconstrói o caminho da grelha nem os itens da mochila. Decide primeiro se precisas da solução ou só do valor." },
    { t: 'complexity', title: 'Famílias de estado e o seu custo típico', rows: [
      { op: 'Linear, k estados por posição', avg: 'O(n·k)', worst: 'O(n·k)', note: 'house robber, comprar/vender com cooldown' },
      { op: 'Grelha', avg: 'O(m·n)', worst: 'O(m·n)', note: 'caminhos, distância de edição, LCS' },
      { op: 'Posição × capacidade', avg: 'O(n·W)', worst: 'O(n·W)', note: 'mochila, subset-sum; pseudo-polinomial' },
      { op: 'Prefixo com corte', avg: 'O(n²)', worst: 'O(n²)', note: 'word break, partição em palíndromos' },
      { op: 'Intervalo (i, j)', avg: 'O(n²) a O(n³)', worst: 'O(n³)', note: 'O(n³) quando se testa cada ponto de corte' },
      { op: 'Máscara × último', avg: 'O(2ⁿ·n²)', worst: 'O(2ⁿ·n²)', note: 'TSP, atribuição' },
      { op: 'Máscara com submáscaras', avg: 'O(3ⁿ)', worst: 'O(3ⁿ)', note: 'partição em grupos; n ≤ ~16' },
    ] },
    { t: 'callout', tone: 'real', title: 'Mundo real', text: "Balanceamento de cargas entre servidores (partição), tokenização e segmentação de palavras em chinês e japonês, roteamento de visitas com poucos pontos (TSP exacto para até ~15 paragens), grelhas de robótica e jogos." },
    { t: 'usecase', title: 'Rota de um estafeta com 12 paragens', context: "Um estafeta do Pede Aqui sai do restaurante com 12 entregas em Maputo e volta ao restaurante.", problem: "Encontrar a ordem de menor distância total.", solution: "Com 12 paragens, Held-Karp resolve exacto: 2¹²·12² ≈ 590 mil operações. Para 30+ paragens usar heurísticas (vizinho mais próximo + 2-opt) ou OR-Tools; o exacto deixa de ser viável.", rejected: ["Força bruta com permutações: 11! ≈ 40 milhões é aceitável, mas 20! não é; escala mal.", "Vizinho mais próximo isolado: rápido, mas pode ficar 25% acima do óptimo ou pior."] },
    { t: 'interview', level: 'Médio', title: 'House Robber', statement: "Escolhe elementos de um vector sem seleccionar dois adjacentes, maximizando a soma.", steps: [
      { title: 'Estado', text: "`take` = melhor soma se levo o actual; `skip` = melhor se o salto." },
      { title: 'Transição', text: "`take' = skip + x` (o anterior não pode ter sido levado); `skip' = max(skip, take)`." },
      { title: 'Cuidado', text: "Calcular `take'` antes de sobrescrever `skip`." },
      { title: 'Código', text: "O(1) de espaço.", ref: 'AdvancedDp.rob' },
    ], complexity: 'O(n) tempo, O(1) espaço.', followups: ['Casas em círculo? (duas execuções: sem a primeira e sem a última)', 'Em árvore? (DP sobre pares levar/saltar por nó)'] },
    { t: 'interview', level: 'Médio', title: 'Partir em dois subconjuntos de soma igual', statement: "É possível dividir o vector em dois grupos com a mesma soma?", steps: [
      { title: 'Reduzir', text: "Soma total ímpar → impossível. Senão, procurar um subconjunto de soma `total/2`." },
      { title: 'Estado', text: "`dp[s]` = é possível formar a soma `s` com os elementos vistos." },
      { title: 'Transição', text: "Para cada `x`, `dp[s] |= dp[s-x]` com `s` a descer." },
      { title: 'Código', text: "Mochila 0/1 booleana.", ref: 'AdvancedDp.canPartition' },
    ], complexity: 'O(n·S) tempo, O(S) espaço.', followups: ['Menor diferença entre as duas somas? (último `s` verdadeiro até total/2)', 'Reconstruir os grupos?'] },
    { t: 'interview', level: 'Difícil', title: 'Caixeiro-viajante exacto', statement: "Dada a matriz de distâncias de n cidades, o menor circuito que visita todas e volta à origem.", steps: [
      { title: 'Porque não permutações', text: "n! explode a partir de n≈12." },
      { title: 'O que importa', text: "Para o futuro só interessa **que cidades já foram visitadas** e **onde estou**, não a ordem em que lá cheguei." },
      { title: 'Estado', text: "`dp[máscara][último]` = menor custo de percorrer exactamente a máscara terminando em `último`." },
      { title: 'Transição', text: "Para cada `nxt` fora da máscara: `dp[máscara | nxt][nxt] = min(…, dp[máscara][último] + d[último][nxt])`." },
      { title: 'Resposta', text: "Mínimo sobre `último` de `dp[todas][último] + d[último][0]`.", ref: 'AdvancedDp.tsp' },
    ], complexity: 'O(2ⁿ·n²) tempo, O(2ⁿ·n) espaço.', followups: ['Como imprimir o circuito? (guardar predecessor)', 'E com 40 cidades? (heurísticas: 2-opt, Lin-Kernighan, OR-Tools)'] },
    { t: 'interview', level: 'Médio', title: 'Maior subsequência palindrómica', statement: "Dada uma string `s`, devolve o comprimento da maior subsequência (não necessariamente contígua) que é um palíndromo. Para `bbbab` a resposta é 4 (`bbbb`).", steps: [
      { title: 'Reconhecer a família', text: "Um palíndromo define-se pelas **duas pontas**: o estado natural é um intervalo `(i, j)`, não um prefixo." },
      { title: 'Estado', text: "`dp[i][j]` = comprimento da maior subsequência palindrómica dentro de `s[i..j]`." },
      { title: 'Transição', text: "Se `s[i] == s[j]`, as duas pontas entram: `dp[i+1][j-1] + 2`. Senão, pelo menos uma fica de fora: `max(dp[i+1][j], dp[i][j-1])`." },
      { title: 'Ordem', text: "`dp[i][j]` depende de `i+1` (linha de baixo) e `j-1` (coluna da esquerda): `i` desce, `j` sobe. Preencher com `i` a subir lê células ainda por calcular." },
      { title: 'Código', text: "Base: `dp[i][i] = 1`. Para `j = i + 1`, `dp[i+1][j-1]` é uma célula abaixo da diagonal, que vale 0, como se quer.", code: `int lps(String s) {
    int n = s.length();
    if (n == 0) return 0;
    int[][] dp = new int[n][n];
    for (int i = n - 1; i >= 0; i--) {
        dp[i][i] = 1;
        for (int j = i + 1; j < n; j++)
            dp[i][j] = s.charAt(i) == s.charAt(j)
                ? dp[i + 1][j - 1] + 2
                : Math.max(dp[i + 1][j], dp[i][j - 1]);
    }
    return dp[0][n - 1];
}` },
      { title: 'Ligação', text: "É equivalente à LCS entre `s` e o seu inverso (módulo de DP). Saber as duas formulações mostra que reconheces a estrutura." },
    ], complexity: 'O(n²) tempo e espaço; O(n) de espaço com duas linhas.', followups: ['Mínimo de inserções para tornar `s` palíndromo? (`n − lps`)', 'E se for substring contígua? (expandir a partir do centro, módulo de strings)'] },
    { t: 'quiz', questions: [
      { q: "Porque o laço de subset-sum 0/1 desce?", options: ["Para ordenar", "Para usar cada elemento no máximo uma vez", "Para poupar memória", "Não importa"], answer: 1, why: "A subir, `dp[s-x]` já incluiria `x` nesta mesma iteração." },
      { q: "Qual o limite prático de Held-Karp?", options: ["n ≈ 8", "n ≈ 20", "n ≈ 100", "ilimitado"], answer: 1, why: "2²⁰·20² ≈ 4×10⁸ operações e memória na ordem das centenas de MB." },
      { q: "Porque se diz que O(n·S) no subset-sum é pseudo-polinomial?", options: ["Porque é polinomial só em média", "Porque é polinomial no valor de S mas exponencial no número de bits necessários para escrever S", "Porque usa memória polinomial", "Porque depende do JIT"], answer: 1, why: "O tamanho da entrada mede-se em bits; duplicar o número de bits de S eleva S ao quadrado." },
      { q: "Numa DP de intervalos `dp[i][j]` que depende de `dp[i+1][j-1]`, que ordem de preenchimento é válida?", options: ["`i` a subir, `j` a subir", "`i` a descer, `j` a subir (ou por comprimento crescente)", "Qualquer ordem", "`j` a descer, `i` a subir"], answer: 1, why: "Os troços mais curtos têm de estar calculados antes dos mais longos que os contêm." },
    ] },
    { t: 'sources', items: [
      { label: 'cp-algorithms: Enumerating submasks of a bitmask', url: 'https://cp-algorithms.com/algebra/all-submasks.html' },
      { label: 'Garey & Johnson (1979), Computers and Intractability (subset-sum, pseudo-polinomial)', url: 'https://en.wikipedia.org/wiki/Computers_and_Intractability' },
      { label: 'Held & Karp (1962), A Dynamic Programming Approach to Sequencing Problems', url: 'https://epubs.siam.org/doi/10.1137/0110015' },
      { label: 'Bellman (1962), Dynamic Programming Treatment of the Travelling Salesman Problem', url: 'https://dl.acm.org/doi/10.1145/321105.321111' },
      { label: 'CLRS, Cap. 14 Dynamic Programming', url: 'https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/' },
      { label: 'Google OR-Tools: Routing', url: 'https://developers.google.com/optimization/routing' },
    ] },
  ],
}
