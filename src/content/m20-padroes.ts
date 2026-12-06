import type { Module } from '../types'
export const m20: Module = {
  id: 'padroes', part: 'Parte 6 · Paradigmas e entrevista', title: 'Padrões de entrevista: dois ponteiros, janela, backtracking, intervalos', icon: '🎯', minutes: 65,
  summary: 'Reconhecer o padrão a partir do enunciado e justificar a escolha com custos.',
  blocks: [
    { t: 'p', text: "Em entrevista, a maior parte dos problemas é uma variação de poucos padrões. O objectivo não é decorar soluções, mas **reconhecer pistas** no enunciado e justificar porquê esse padrão serve. Esta tabela é o mapa." },
    { t: 'complexity', title: 'Pista no enunciado → padrão', head: ['Pista no enunciado', 'Padrão', 'Custo', 'Nota'], rows: [
      { op: 'Array ordenado; par/triplo com soma alvo', avg: 'Dois ponteiros', worst: 'O(n)–O(n²)', note: 'ponteiros nas pontas, mover pelo sinal da soma' },
      { op: 'Subarray/substring contíguo com restrição', avg: 'Janela deslizante', worst: 'O(n)', note: 'só com monotonia (sem negativos, ou contagens)' },
      { op: 'Soma de intervalo/subarray com negativos', avg: 'Prefix sums + HashMap', worst: 'O(n)', note: 'módulo 2' },
      { op: '"Próximo maior/menor", histogramas', avg: 'Pilha monótona', worst: 'O(n)', note: 'módulo 4' },
      { op: 'Pertença, frequência, duplicados', avg: 'HashMap/HashSet', worst: 'O(n)', note: 'módulo 5' },
      { op: 'Top-K, mediana, fusão de listas', avg: 'Heap', worst: 'O(n log k)', note: 'módulo 8' },
      { op: 'Todas as combinações/permutações/subconjuntos', avg: 'Backtracking', worst: 'exponencial', note: 'escolher, explorar, desfazer' },
      { op: 'Intervalos sobrepostos', avg: 'Ordenar por início + varrer', worst: 'O(n log n)', note: 'fundir, contar salas' },
      { op: 'Mínimo/máximo com escolhas sobrepostas', avg: 'DP', worst: 'polinomial', note: 'módulo 19' },
      { op: 'Pesquisa num espaço de respostas monótono', avg: 'Pesquisa binária', worst: 'O(n log R)', note: 'módulo 6' },
    ] },
    { t: 'h', text: 'Dois ponteiros' },
    { t: 'src', ref: 'Patterns.threeSum', title: '3Sum: ordenar + dois ponteiros' },
    { t: 'p', text: "Fixa um elemento e usa dois ponteiros no resto ordenado. A soma pequena demais move o ponteiro esquerdo (aumenta); grande demais move o direito. Os `while` que saltam duplicados garantem triplos únicos sem usar `Set`." },
    { t: 'h', text: 'Porque é que os dois ponteiros são correctos' },
    { t: 'p', text: "O argumento é de **eliminação**. Num array ordenado, com `l` à esquerda e `r` à direita: se `a[l] + a[r] < alvo`, então `a[l]` somado a **qualquer** elemento ainda em jogo (todos ≤ `a[r]`) também fica abaixo do alvo, logo `a[l]` não pertence a nenhuma solução e pode ser descartado. Simetricamente para `a[r]` quando a soma é grande demais. Cada passo elimina um elemento com prova, por isso em n passos cobrem-se os n² pares sem os enumerar. Se não consegues formular esta frase para o teu problema («o que posso descartar e porquê»), os dois ponteiros provavelmente não se aplicam." },
    { t: 'list', items: [
      "**Opostos** (pontas → centro): soma alvo em array ordenado, palíndromos, contentor com mais água.",
      "**Mesma direcção, leitura/escrita**: compactar in-place (remover duplicados, mover zeros), particionar.",
      "**Rápido/lento**: ciclo em lista ligada, meio da lista (módulo de listas).",
      "**Um ponteiro por sequência**: fundir dois arrays ordenados, intersecção de listas ordenadas.",
    ] },
    { t: 'code', title: 'Ponteiro de leitura e ponteiro de escrita', code: `// Remover duplicados de um array ordenado, in-place; devolve o novo comprimento
int dedupe(int[] a) {
    if (a.length == 0) return 0;
    int w = 1;                                   // invariante: a[0..w) não tem duplicados
    for (int r = 1; r < a.length; r++)
        if (a[r] != a[w - 1]) a[w++] = a[r];
    return w;
}` },
    { t: 'h', text: 'Janela deslizante' },
    { t: 'src', ref: 'Patterns.longestUnique', title: 'Maior substring sem caracteres repetidos' },
    { t: 'callout', tone: 'info', title: 'Quando a janela é válida', text: "Funciona se acrescentar elementos só pode **piorar** a restrição (ou tornar-se monotonicamente melhor). Com valores negativos e restrição de soma, não há monotonia: usa prefix sums." },
    { t: 'code', title: 'Molde da janela de tamanho variável', code: `// Menor subarray com soma >= alvo (valores todos positivos)
int minLen(int[] a, int target) {
    int best = Integer.MAX_VALUE, sum = 0;
    for (int l = 0, r = 0; r < a.length; r++) {
        sum += a[r];                             // 1) expandir à direita
        while (sum >= target) {                  // 2) encolher enquanto a janela for válida
            best = Math.min(best, r - l + 1);    // 3) registar a resposta
            sum -= a[l++];
        }
    }
    return best == Integer.MAX_VALUE ? 0 : best;
}` },
    { t: 'p', text: "Há um `while` dentro de um `for`, mas o custo é **O(n)**: `r` avança n vezes e `l` também avança no máximo n vezes no total (nunca recua). É a mesma análise amortizada da pilha monótona. O molde tem duas formas: para «a **menor** janela válida», encolhe-se enquanto for válida e regista-se dentro do `while` (como acima); para «a **maior** janela válida», encolhe-se enquanto for **inválida** e regista-se depois do `while`. Janela de tamanho fixo `k` é o caso simples: entra `a[r]`, sai `a[r − k]`." },
    { t: 'callout', tone: 'tip', title: 'O estado da janela', text: "A pergunta de desenho é: «que resumo da janela consigo actualizar em O(1) quando entra e quando sai um elemento?». Soma: um `long`. Contagens de caracteres: `int[26]` ou `int[128]` (mais rápido que `HashMap<Character,Integer>`). Número de distintos: contagens mais um contador de quantas são > 0. **Máximo** da janela não se actualiza em O(1) ao sair um elemento: é preciso um deque monótono (módulo de sparse table e deque)." },
    { t: 'h', text: 'Backtracking: escolher, explorar, desfazer' },
    { t: 'src', ref: 'Patterns.permutations', title: 'Permutações' },
    { t: 'p', text: "O esqueleto serve para subconjuntos, combinações, N-rainhas, sudoku. A poda (`if (soma > alvo) return`) é o que o faz viável. Custo típico: O(n · n!) para permutações, O(2ⁿ) para subconjuntos. Atenção: acrescentar `new ArrayList<>(cur)` ao resultado (copiar), porque `cur` é reutilizado." },
    { t: 'h', text: 'Intervalos e Kadane' },
    { t: 'src', ref: 'Patterns.mergeIntervals', title: 'Fundir intervalos' },
    { t: 'src', ref: 'Patterns.kadane', title: 'Kadane: maior soma de subarray contíguo' },
    { t: 'p', text: "**Kadane é DP com o espaço optimizado**: `melhorAqui[i]` = maior soma de um subarray que **termina** em `i` = `max(a[i], melhorAqui[i−1] + a[i])`; a resposta é o máximo desses valores. Só o valor anterior interessa, logo basta uma variável. A decisão em cada posição é «continuo o subarray anterior ou começo um novo aqui?». Dois cuidados: inicializar com `a[0]` (e não 0), senão um array só de negativos devolve 0, que não corresponde a nenhum subarray não vazio; e usar `long` se a soma puder passar de 2³¹." },
    { t: 'h', text: 'Linha de varrimento: transformar intervalos em eventos' },
    { t: 'p', text: "Fundir intervalos responde «que períodos estão cobertos?». Para «**quantos** estão activos ao mesmo tempo, no máximo?» (salas de reunião, estafetas ocupados, ligações simultâneas) converte-se cada intervalo em dois eventos, +1 no início e −1 no fim, e varrem-se por ordem de tempo. Ordenar inícios e fins em separado dá o mesmo resultado com menos código:" },
    { t: 'code', title: 'Máximo de intervalos em simultâneo', code: `// Intervalos [início, fim) com início < fim
int maxOverlap(int[][] iv) {
    int n = iv.length;
    int[] s = new int[n], e = new int[n];
    for (int i = 0; i < n; i++) { s[i] = iv[i][0]; e[i] = iv[i][1]; }
    Arrays.sort(s); Arrays.sort(e);
    int cur = 0, best = 0;
    for (int i = 0, j = 0; i < n; i++) {
        while (e[j] <= s[i]) { j++; cur--; }     // quem já terminou liberta o recurso
        best = Math.max(best, ++cur);
    }
    return best;
}` },
    { t: 'callout', tone: 'trap', title: 'Empates nos extremos', text: "Um intervalo que termina às 10:00 e outro que começa às 10:00 sobrepõem-se? Depende de os intervalos serem fechados ou semi-abertos, e isso muda um `<` para `<=` no código (acima, `<=` significa que **não** se sobrepõem). Pergunta sempre. Com eventos explícitos, a mesma decisão aparece na ordem de desempate: processar os fins antes dos inícios no mesmo instante, ou o contrário." },
    { t: 'h', text: 'Erros que custam a entrevista' },
    { t: 'list', items: [
      "**Comparador por subtracção**: `(x, y) -> x[0] - y[0]` dá overflow com valores de sinais opostos e ordena mal. Usa `Integer.compare(x[0], y[0])` ou `Comparator.comparingInt(x -> x[0])`.",
      "**Overflow de `int`** em somas e produtos (`Math.min(h[l], h[r]) * (r - l)` com valores grandes): acumula em `long`.",
      "**Ordenar e perder os índices**: se a resposta pede posições originais, ordena pares (valor, índice) ou usa um mapa.",
      "**Guardar a lista mutável** no resultado do backtracking em vez de uma cópia.",
      "**Janela com negativos**: a soma deixa de ser monótona; muda para prefix sums + `HashMap`.",
      "**Alterar a entrada** sem perguntar (ordenar o array do chamador); diz que o fazes ou copia.",
      "**Casos vazios**: array de tamanho 0 ou 1, `k = 0`, string vazia. Trata-os na primeira linha.",
    ] },
    { t: 'usecase', title: 'Janelas de entrega sobrepostas', context: 'Os restaurantes definem janelas de preparação e os estafetas janelas de disponibilidade.', problem: 'Encontrar períodos em que existe pelo menos um estafeta livre, e detectar sobreposições erradas nos horários dos restaurantes.', solution: 'Ordenar intervalos por início e varrer fundindo sobreposições (O(n log n)); para contar o máximo de estafetas em simultâneo, ordenar eventos de início/fim e manter um contador (sweep line).', rejected: ['Comparar todos os pares: O(n²).', 'Marcar minuto a minuto num array do dia: perde generalidade se a granularidade mudar.'] },
    { t: 'interview', level: 'Médio', title: 'Dois números que somam o alvo', statement: 'Dado `int[]` e `target`, devolve os índices de dois números que somam `target`. Existe exactamente uma solução.', steps: [
      { title: 'Força bruta e a sua falha', text: "Dois ciclos, O(n²). Aceitável para n pequeno; o interlocutor espera ver que reconheces a melhoria." },
      { title: 'Reformular', text: "Para cada `x`, procuro `target − x`. Isto é uma **pesquisa por pertença**: HashMap valor → índice." },
      { title: 'Uma só passagem', text: "Procurar o complemento **antes** de inserir `x` evita usar o mesmo elemento duas vezes (importante com `target = 2x`)." },
      { title: 'Código', text: 'O(n) tempo, O(n) espaço.', ref: 'Patterns.twoSum' },
      { title: 'Variante com array ordenado', text: "Se o array estiver ordenado e o enunciado exigir O(1) espaço, dois ponteiros (esquerda/direita) dão O(n) sem mapa. Mas os índices originais perdem-se se tiveres de ordenar primeiro." },
    ], complexity: 'O(n) tempo, O(n) espaço (HashMap).', followups: ['Como seria se pudesse haver várias soluções? (devolver todas e tratar duplicados)', 'E 3Sum? (ordenar + dois ponteiros, O(n²))'] },
    { t: 'interview', level: 'Médio', title: 'Substring mais longa sem repetições', statement: 'Dada uma string, devolve o comprimento da maior substring sem caracteres repetidos.', steps: [
      { title: 'Força bruta', text: "Testar todas as substrings com um conjunto: O(n³) ou O(n²) com paragem antecipada." },
      { title: 'Janela [left, right]', text: "Avança `right`; se `s[right]` já existe dentro da janela, move `left` para depois da ocorrência anterior." },
      { title: 'Ponto subtil', text: "Guardar a **última posição** de cada carácter (`Map<Character,Integer>`). Só saltar `left` se a ocorrência anterior estiver **dentro** da janela (`prev ≥ left`); senão a janela recuaria." },
      { title: 'Código', text: 'Uma passagem, `put` devolve o valor anterior.', ref: 'Patterns.longestUnique' },
      { title: 'Verificar', text: "`\"abba\"`: na segunda `a`, `prev = 0 < left = 2`; sem a condição, `left` voltaria a 1. A condição `prev ≥ left` previne isso." },
    ], complexity: 'O(n) tempo, O(min(n, alfabeto)) espaço.', followups: ['E com no máximo k caracteres distintos? (mapa de contagens + encolher janela)', 'E Unicode? (iterar por code points)'] },
    { t: 'interview', level: 'Médio', title: 'Todas as permutações', statement: 'Devolve todas as permutações de `int[]` com elementos distintos.', steps: [
      { title: 'Estrutura da árvore de decisão', text: "Em cada posição escolho um elemento ainda não usado. A árvore tem n! folhas." },
      { title: 'Esqueleto escolher/explorar/desfazer', text: "Marcar `used[i]`, adicionar a `cur`, recursar, e **desfazer** as duas coisas no regresso." },
      { title: 'Erro clássico', text: "`out.add(cur)` guarda a mesma lista mutável: no fim todas as entradas ficam vazias. Copiar: `new ArrayList<>(cur)`." },
      { title: 'Código', text: 'Com `boolean[] used`.', ref: 'Patterns.permutations' },
      { title: 'Com duplicados no input', text: "Ordenar primeiro e saltar `a[i] == a[i−1]` quando `!used[i−1]` (evita permutações repetidas)." },
    ], complexity: 'O(n · n!) tempo (n! resultados, cada um copiado em O(n)), O(n) espaço de recursão.', followups: ['Como gerar a k-ésima permutação sem as gerar todas? (sistema factorial)', 'E combinações de tamanho k?'] },
    { t: 'interview', level: 'Médio', title: 'Contentor com mais água', statement: 'Dado `int[] h` com alturas de linhas verticais, escolhe duas que, com o eixo horizontal, formem o contentor de maior área: `min(h[l], h[r]) * (r − l)`.', steps: [
      { title: 'Força bruta', text: "Todos os pares: O(n²). Correcto e serve de oráculo para testar a versão rápida." },
      { title: 'Começar pelo mais largo', text: "Com `l = 0` e `r = n − 1` tens a largura máxima. Qualquer outro par é mais estreito; só pode ganhar se for mais **alto**." },
      { title: 'Que ponteiro mover (a prova)', text: "Seja `h[l] < h[r]`. Qualquer contentor que use `l` com outro `r' < r` tem largura menor e altura ≤ `h[l]`: nunca melhor que o actual. Logo `l` já deu o seu melhor e pode ser descartado. Mover o ponteiro mais alto seria deitar fora um candidato sem prova." },
      { title: 'Código', text: "Uma passagem; em caso de empate qualquer um serve.", code: `int maxArea(int[] h) {
    int l = 0, r = h.length - 1, best = 0;
    while (l < r) {
        best = Math.max(best, Math.min(h[l], h[r]) * (r - l));
        if (h[l] < h[r]) l++; else r--;
    }
    return best;
}` },
      { title: 'Validar', text: "`[1,8,6,2,5,4,8,3,7]` → 49 (alturas 8 e 7, largura 7). Testar também dois elementos e alturas todas iguais." },
    ], complexity: 'O(n) tempo, O(1) espaço.', followups: ['E a água retida entre barras (trapping rain water)? (dois ponteiros com máximos à esquerda e à direita, ou pilha monótona)', 'E se as alturas puderem chegar a 10⁹? (área em `long`)'] },
    { t: 'quiz', questions: [
      { q: 'Quando a janela deslizante deixa de ser correcta?', options: ['Em strings', 'Quando a restrição não é monótona com o tamanho da janela (ex.: soma com negativos)', 'Quando k é grande', 'Em arrays ordenados'], answer: 1, why: 'Sem monotonia, mover os ponteiros não permite concluir que se pode descartar casos.' },
      { q: 'Em backtracking, qual o passo que se esquece com mais frequência?', options: ['Escolher', 'Desfazer a escolha antes de tentar a alternativa', 'Parar', 'Ordenar'], answer: 1, why: 'Sem desfazer, o estado de uma ramificação contamina as seguintes.' },
      { q: 'Uma janela deslizante tem um `while` dentro de um `for`. Porque é O(n) e não O(n²)?', options: ['Porque o `while` executa no máximo uma vez por iteração', 'Porque cada ponteiro só avança: no total, `l` e `r` movem-se no máximo n vezes cada', 'Porque o compilador optimiza o ciclo', 'Porque a entrada está ordenada'], answer: 1, why: 'É uma análise amortizada: o trabalho total do `while` ao longo de toda a execução é limitado pelos n avanços de `l`.' },
      { q: 'Porque é perigoso `Arrays.sort(iv, (x, y) -> x[0] - y[0])`?', options: ['É mais lento que `Integer.compare`', 'A subtracção pode dar overflow e inverter o sinal, ordenando mal', 'Não compila', 'Não é estável'], answer: 1, why: 'Com um valor muito negativo e outro muito positivo a diferença não cabe em `int`. `Integer.compare` não tem esse problema.' },
    ] },
    { t: 'sources', items: [
      { label: 'Bentley (1984), Programming Pearls: Algorithm Design Techniques, CACM (subarray de soma máxima)', url: 'https://dl.acm.org/doi/10.1145/358234.381162' },
      { label: 'Sedgewick & Wayne, 2.5 Applications of sorting', url: 'https://algs4.cs.princeton.edu/25applications/' },
      { label: 'Java SE 25: Comparator (comparingInt)', url: 'https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/Comparator.html' },
      { label: 'Skiena, The Algorithm Design Manual (3.ª ed.)', url: 'https://www.algorist.com/' },
      { label: 'McDowell, Cracking the Coding Interview', url: 'https://www.crackingthecodinginterview.com/' },
      { label: 'Java SE 25: Arrays.binarySearch', url: 'https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/Arrays.html' },
    ] },
  ],
}
