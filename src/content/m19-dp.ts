import type { Module } from '../types'
export const m19: Module = {
  id: 'dp', part: 'Parte 6 · Paradigmas e entrevista', title: 'Programação dinâmica: do raciocínio à tabela', icon: '🧮', minutes: 70,
  summary: 'Subproblemas sobrepostos, estado, transição, memoização e tabela; mochila, LCS, edição, moedas e LIS.',
  blocks: [
    { t: 'p', text: "Programação dinâmica (DP) resolve problemas que têm **subestrutura óptima** (a solução óptima contém soluções óptimas de subproblemas) e **subproblemas sobrepostos** (o mesmo subproblema aparece muitas vezes). Guarda-se cada resposta uma vez, trocando tempo exponencial por polinomial." },
    { t: 'h', text: 'Receita em 5 passos (a usar em entrevista)' },
    { t: 'list', items: [
      "**1. Estado**: que informação mínima identifica um subproblema? (`dp[i]`, `dp[i][j]`, `dp[i][capacidade]`)",
      "**2. Significado**: escreve em uma frase o que `dp[estado]` representa. Se não consegues, o estado está errado.",
      "**3. Transição**: como `dp[estado]` depende de estados menores? (escolhas: levar/não levar, incluir/excluir)",
      "**4. Base e ordem**: casos mais pequenos, e uma ordem de preenchimento que respeite as dependências.",
      "**5. Resposta e otimização de espaço**: onde está a resposta? Só preciso da linha anterior?",
    ] },
    { t: 'p', text: "Duas formas equivalentes: **top-down** (recursão + memoização; só calcula o necessário, risco de pilha profunda) e **bottom-up** (tabela; sem recursão, permite reduzir espaço)." },
    { t: 'h', text: 'Do exponencial ao linear: o mesmo problema de três maneiras' },
    { t: 'p', text: "«De quantas maneiras se sobe uma escada de `n` degraus, subindo 1 ou 2 de cada vez?» O último passo foi de 1 ou de 2 degraus, logo `ways(n) = ways(n−1) + ways(n−2)`. A recorrência é a mesma nas três versões; o que muda é **quantas vezes** cada subproblema é calculado." },
    { t: 'code', title: 'Recursão ingénua, memoização e tabela', code: `// 1) Recursão ingénua: número de chamadas exponencial (cresce como Fibonacci)
long ways(int n) { return n <= 1 ? 1 : ways(n - 1) + ways(n - 2); }

// 2) Top-down com memoização: cada estado é calculado uma vez -> O(n)
long ways(int n, long[] memo) {                 // memo = new long[n + 1], 0 = por calcular
    if (n <= 1) return 1;
    if (memo[n] != 0) return memo[n];
    return memo[n] = ways(n - 1, memo) + ways(n - 2, memo);
}

// 3) Bottom-up com espaço O(1): só os dois estados anteriores interessam
long waysIter(int n) {
    long a = 1, b = 1;                          // ways(0), ways(1)
    for (int i = 2; i <= n; i++) { long c = a + b; a = b; b = c; }
    return b;
}` },
    { t: 'p', text: "Regra para calcular a complexidade de qualquer DP: **tempo = número de estados × custo de uma transição**; **espaço = número de estados que precisam de estar vivos ao mesmo tempo**. Na escada: n estados × O(1). Na mochila: n·C estados × O(1). Na LIS quadrática: n estados × O(n) por transição. Se a conta der demasiado, o estado tem informação a mais ou a transição pode ser acelerada com uma estrutura (pesquisa binária, heap, árvore de segmentos)." },
    { t: 'callout', tone: 'trap', title: 'Armadilhas da memoização em Java', text: "(1) Recursão com profundidade de dezenas de milhares de níveis rebenta a pilha (`StackOverflowError`): para estados lineares grandes usa bottom-up. (2) `HashMap<String, Long>` como memo, com chaves construídas por concatenação, é muito mais lento do que um `long[]` ou `long[][]` indexado pelo estado; usa arrays sempre que o estado for um ou dois inteiros pequenos. (3) Não uses `memo.computeIfAbsent(k, f)` com `f` recursiva sobre o mesmo `HashMap`: a função altera o mapa durante o cálculo e, desde o Java 9, isso lança `ConcurrentModificationException`. (4) Usa um valor sentinela que não possa ser resposta (-1, ou um `boolean[]` de «calculado»); 0 só serve se 0 nunca for resultado válido." },
    { t: 'h', text: 'Mochila 0/1' },
    { t: 'viz', title: 'Tabela da mochila (capacidade 7)', caption: 'Âmbar: «levar» (linha anterior, capacidade − peso); azul: «não levar» (célula acima); rosa: célula actual.', variants: [{ label: 'Mochila 0/1', kind: 'dp-knapsack' }] },
    { t: 'src', ref: 'Dp.knapsack', title: 'Mochila com um só vector (capacidade de trás para a frente)' },
    { t: 'callout', tone: 'trap', title: 'Direcção do ciclo', text: "Na mochila 0/1 com vector único, a capacidade percorre-se **de trás para a frente**: assim cada item é usado no máximo uma vez. De frente para trás obtém-se a mochila ilimitada (cada item usável várias vezes), ou seja, o problema das moedas." },
    { t: 'h', text: 'Porque é que a mochila é «pseudo-polinomial»' },
    { t: 'p', text: "O(n·C) parece polinomial, mas `C` é o **valor** da capacidade, não o tamanho da entrada: escrever `C` ocupa apenas log₂ C bits, por isso o custo é exponencial no número de bits. Duplicar os dígitos de `C` eleva o tempo ao quadrado. A mochila 0/1 é NP-difícil; a tabela é rápida apenas enquanto `C` for pequeno." },
    { t: 'list', items: [
      "**C enorme, n pequeno (até ~40)**: meet in the middle. Enumerar os subconjuntos de cada metade (2^(n/2) cada), ordenar uma e combinar por pesquisa binária.",
      "**C enorme, valores pequenos**: inverter o estado. `dp[v]` = menor peso que atinge valor `v`; custo O(n · soma dos valores).",
      "**Pesos não inteiros**: escalar para inteiros (cêntimos, gramas) ou aceitar uma aproximação arredondando. Com `double` como índice não há tabela.",
      "**Itens divisíveis** (mochila fraccionária): deixa de ser DP; ordenar por valor/peso e encher é óptimo (módulo de gananciosos).",
    ] },
    { t: 'h', text: 'Subsequência comum mais longa (LCS)' },
    { t: 'viz', title: 'LCS de ABCBDAB e BDCABA', variants: [{ label: 'LCS', kind: 'dp-lcs' }] },
    { t: 'src', ref: 'Dp.lcs', title: 'LCS' },
    { t: 'src', ref: 'Dp.editDistance', title: 'Distância de edição (Levenshtein) com duas linhas' },
    { t: 'src', ref: 'Dp.coinChange', title: 'Troco com o menor nº de moedas' },
    { t: 'src', ref: 'Dp.lis', title: 'Maior subsequência crescente em O(n log n)' },
    { t: 'h', text: 'Reconstruir a solução, não só o valor' },
    { t: 'p', text: "A tabela dá o **valor** óptimo; a solução propriamente dita (que itens, que caracteres, que moedas) obtém-se andando para trás a partir da resposta, repetindo em cada célula a pergunta «de que vizinho veio este valor?». Para a LCS:" },
    { t: 'code', title: 'Reconstrução da LCS a partir da tabela completa', code: `// dp[i][j] = LCS dos primeiros i caracteres de a e dos primeiros j de b (já preenchida)
var sb = new StringBuilder();
for (int i = a.length(), j = b.length(); i > 0 && j > 0; ) {
    if (a.charAt(i - 1) == b.charAt(j - 1)) { sb.append(a.charAt(i - 1)); i--; j--; }  // diagonal: faz parte
    else if (dp[i - 1][j] >= dp[i][j - 1]) i--;                                        // veio de cima
    else j--;                                                                          // veio da esquerda
}
String lcs = sb.reverse().toString();` },
    { t: 'callout', tone: 'trap', title: 'Optimizar o espaço apaga o caminho', text: "Com duas linhas (ou um só vector) ficas com o valor mas perdes a informação para reconstruir. Opções: guardar a tabela completa; guardar só a **decisão** tomada em cada estado (um `boolean`/`byte` por célula em vez de um `int`, ou um `BitSet`); ou, para LCS e distância de edição, o algoritmo de Hirschberg, que reconstrói em espaço linear por divisão e conquista. Pergunta sempre ao entrevistador se quer o valor ou a solução antes de optimizar o espaço." },
    { t: 'h', text: 'Famílias de DP: reconhecer o estado' },
    { t: 'list', items: [
      "**Linear** `dp[i]`: resposta para o prefixo até `i` ou que **termina** em `i` (escada, Kadane, LIS, assaltante).",
      "**Duas sequências** `dp[i][j]`: prefixos de duas strings (LCS, distância de edição, alinhamento).",
      "**Mochila** `dp[c]` ou `dp[i][c]`: recurso restante como dimensão (mochila, troco, partição em somas iguais).",
      "**Grelha** `dp[r][c]`: caminhos numa matriz, só com movimentos numa direcção.",
      "**Intervalos** `dp[l][r]`: resposta para o segmento `l..r`, preenchido por comprimento crescente (multiplicação de matrizes, palíndromos).",
      "**Subconjuntos** `dp[máscara][i]`: conjunto de visitados como bits (caixeiro-viajante; módulos de bits e de DP avançada).",
      "**Árvores** `dp[nó][estado]`: combinar respostas dos filhos em pós-ordem.",
    ] },
    { t: 'callout', tone: 'tip', title: 'Quando não é DP', text: "Sem **sobreposição** de subproblemas, memoizar não poupa nada: é divisão e conquista (merge sort). Se uma escolha local é comprovadamente segura (argumento de troca), um **ganancioso** é mais simples e mais rápido (módulo de gananciosos). Se o estado necessário é «todo o caminho até aqui», o número de estados explode: é backtracking com poda, não DP. E desconfia de DP quando a decisão futura depende de **como** chegaste ao estado e não apenas do estado: falta informação no estado." },
    { t: 'callout', tone: 'real', title: 'Mundo real', text: "`diff` e controlo de versões (LCS/Myers), correcção ortográfica e deduplicação fuzzy (distância de edição), alinhamento de sequências de ADN (Needleman-Wunsch), quebra de linhas do TeX, Viterbi em reconhecimento de fala, planeamento de capacidade e orçamentos (mochila), e preços/descontos óptimos." },
    { t: 'complexity', rows: [
      { op: 'Mochila 0/1', avg: 'O(n·C)', worst: 'O(n·C)', note: 'pseudo-polinomial; espaço O(C)' },
      { op: 'LCS / distância de edição', avg: 'O(n·m)', worst: 'O(n·m)', note: 'espaço O(min(n,m)) com duas linhas (sem reconstrução)' },
      { op: 'Troco', avg: 'O(A·k)', worst: 'O(A·k)', note: 'A = montante, k = nº de moedas' },
      { op: 'LIS com busca binária', avg: 'O(n log n)', worst: 'O(n log n)', note: 'versão O(n²) com dp[i]' },
    ] },
    { t: 'usecase', title: 'Sugestão de pedido para atingir entrega grátis', context: 'O Pede Aqui oferece entrega grátis acima de 600 MT. O cliente tem 480 MT no carrinho.', problem: 'Sugerir itens do restaurante que cheguem a 600 MT gastando o mínimo extra, sem passar muito.', solution: 'Variante de subset-sum/mochila: `dp[v]` = verdadeiro se for possível somar exactamente `v` (em MT, inteiros) com itens distintos; procurar o menor `v ≥ 120`. Reconstrução com tabela auxiliar. Cardinalidade pequena (menus de ~30 itens) torna-o instantâneo.', rejected: ['Força bruta 2^30: inviável.', 'Ganancioso (maior item primeiro): pode falhar quando uma combinação de dois itens baratos fica mais perto.'] },
    { t: 'interview', level: 'Médio', title: 'Troco: menor número de moedas', statement: 'Dado `coins` e um `amount`, devolve o menor número de moedas que somam `amount`, ou -1.', steps: [
      { title: 'Ganancioso não serve', text: "Com moedas `{1, 3, 4}` e montante 6, o ganancioso escolhe 4+1+1 (3 moedas) mas o óptimo é 3+3 (2). Dar um contra-exemplo prova que precisas de DP." },
      { title: 'Estado e significado', text: "`dp[a]` = menor número de moedas para fazer o montante `a`." },
      { title: 'Transição', text: "Para cada moeda `c ≤ a`: `dp[a] = min(dp[a], dp[a − c] + 1)`." },
      { title: 'Base', text: "`dp[0] = 0`. Os restantes começam em «infinito» (usar `amount + 1` para evitar overflow ao somar 1)." },
      { title: 'Código', text: 'Bottom-up, O(A·k).', ref: 'Dp.coinChange' },
      { title: 'Resposta', text: "Se `dp[amount] > amount` (ainda «infinito»), não é possível: -1." },
    ], complexity: 'O(A·k) tempo, O(A) espaço.', followups: ['Quantas combinações diferentes? (ordem dos ciclos inverte: moedas por fora)', 'Reconstruir as moedas usadas? (guardar a última moeda por montante)'] },
    { t: 'interview', level: 'Médio', title: 'Maior subsequência crescente', statement: 'Devolve o comprimento da maior subsequência estritamente crescente de `int[]`.', steps: [
      { title: 'DP O(n²)', text: "`dp[i]` = tamanho da LIS que **termina** em `i`: `1 + max(dp[j])` para `j < i` com `a[j] < a[i]`. Resposta: o máximo de `dp`." },
      { title: 'Melhorar: pensar numa lista de «caudas»', text: "`tails[k]` = menor valor com que pode terminar uma subsequência crescente de comprimento `k+1`. `tails` é **sempre crescente**, logo podemos usar pesquisa binária." },
      { title: 'Regra de actualização', text: "Para cada `x`: procura a primeira posição `i` com `tails[i] ≥ x` e substitui; se não existe, acrescenta (a LIS cresce)." },
      { title: 'Cuidado', text: "`tails` **não** é uma subsequência real; apenas o seu tamanho é a resposta. Para a reconstruir guardam-se predecessores." },
      { title: 'Código', text: '`Arrays.binarySearch` devolve `-(ponto de inserção) − 1` se ausente.', ref: 'Dp.lis' },
    ], complexity: 'O(n log n) tempo, O(n) espaço.', followups: ['E não estritamente crescente? (upper bound em vez de lower bound)', 'Reconstruir a sequência?'] },
    { t: 'interview', level: 'Difícil', title: 'Distância de edição', statement: 'Devolve o menor número de inserções, remoções e substituições para transformar `a` em `b`.', steps: [
      { title: 'Estado', text: "`dp[i][j]` = distância entre os primeiros `i` caracteres de `a` e os primeiros `j` de `b`." },
      { title: 'Casos base', text: "`dp[i][0] = i` (apagar tudo) e `dp[0][j] = j` (inserir tudo)." },
      { title: 'Transição', text: "Se `a[i−1] == b[j−1]`, custo da diagonal. Senão `1 + min(substituir=diag, apagar=cima, inserir=esquerda)`." },
      { title: 'Espaço', text: "Cada linha só depende da anterior: duas linhas bastam (O(min(n,m)) espaço se escolheres a mais curta como largura)." },
      { title: 'Código', text: 'Com duas linhas rotativas.', ref: 'Dp.editDistance' },
      { title: 'Validar', text: "«kitten» → «sitting» = 3 (k→s, e→i, +g); confirmado em teste." },
    ], complexity: 'O(n·m) tempo, O(min(n,m)) espaço.', followups: ['Como recuperar as operações? (tabela completa + retrocesso)', 'Com custos diferentes por operação? (a mesma tabela)'] },
    { t: 'quiz', questions: [
      { q: 'Na mochila 0/1 com vector único, porque se percorre a capacidade de trás para a frente?', options: ['Por estética', 'Para não usar o mesmo item mais de uma vez', 'Para poupar memória', 'Para evitar overflow'], answer: 1, why: 'Percorrendo de trás, `dp[c − w]` ainda é o valor da iteração anterior (sem o item actual).' },
      { q: 'O que torna um problema candidato a DP?', options: ['Ter inteiros', 'Subproblemas sobrepostos e subestrutura óptima', 'Usar recursão', 'Ter uma matriz'], answer: 1, why: 'Sem sobreposição, divide-e-conquista basta; sem subestrutura óptima, a combinação de soluções locais não é óptima.' },
      { q: 'Como se estima o tempo de uma DP?', options: ['Número de estados × custo de cada transição', 'Sempre O(n²)', 'Profundidade da recursão', 'Tamanho da resposta'], answer: 0, why: 'Cada estado é calculado uma vez; o custo total é a soma do trabalho de todas as transições.' },
      { q: 'A mochila resolve-se em O(n·C). Porque não é um algoritmo polinomial?', options: ['Porque usa uma tabela', 'Porque C é um valor numérico: o custo é exponencial no número de bits de C', 'Porque n pode ser grande', 'Porque usa recursão'], answer: 1, why: 'O tamanho da entrada é log C bits; O(n·C) é polinomial no valor e exponencial no comprimento. Diz-se pseudo-polinomial.' },
      { q: 'Reduziste a LCS a duas linhas de tabela. O que perdeste?', options: ['A correcção do comprimento', 'A possibilidade de reconstruir a subsequência por retrocesso', 'A complexidade temporal O(n·m)', 'Nada'], answer: 1, why: 'O retrocesso precisa das linhas antigas. O valor continua certo; para recuperar a sequência é preciso a tabela, as decisões, ou Hirschberg.' },
    ] },
    { t: 'sources', items: [
      { label: 'Bellman (1957), Dynamic Programming', url: 'https://press.princeton.edu/books/paperback/9780691146683/dynamic-programming' },
      { label: 'CLRS, Cap. 14 Dynamic Programming', url: 'https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/' },
      { label: 'Wagner & Fischer (1974), The String-to-String Correction Problem', url: 'https://dl.acm.org/doi/10.1145/321796.321811' },
      { label: 'Hirschberg (1975), A linear space algorithm for computing maximal common subsequences', url: 'https://dl.acm.org/doi/10.1145/360825.360861' },
      { label: 'Java SE 25: HashMap.computeIfAbsent (ConcurrentModificationException)', url: 'https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/HashMap.html' },
      { label: 'Fredman (1975), On computing the length of longest increasing subsequences', url: 'https://www.sciencedirect.com/science/article/pii/0012365X75900586' },
    ] },
  ],
}
