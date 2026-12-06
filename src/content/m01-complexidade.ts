import type { Module } from '../types'
export const m01: Module = {
  id: 'complexidade', part: 'Parte 1 · Fundamentos', title: 'Complexidade e modelo de custo em Java', icon: '📈', minutes: 45,
  summary: 'Big-O, amortização, memória na JVM e como medir sem enganar.',
  blocks: [
    { t: 'p', text: "Complexidade assintótica descreve como o custo cresce com o tamanho da entrada `n`, ignorando constantes. É a primeira ferramenta para eliminar abordagens inviáveis. Não é a última: em Java, constantes (cache da CPU, boxing, alocação, GC) decidem entre duas soluções com a mesma ordem de grandeza." },
    { t: 'h', text: 'Notações que realmente usas' },
    { t: 'list', items: [
      "**O(f)**: limite superior. «No pior caso cresce no máximo como f.» É a notação de entrevista.",
      "**Ω(f)** e **Θ(f)**: limite inferior e limite justo. Ordenar por comparações é Θ(n log n) no pior caso, não apenas O(n log n).",
      "**Amortizado**: custo médio por operação sobre uma sequência. `ArrayList.add` é O(1) amortizado, embora uma operação isolada faça cópia O(n).",
      "**Caso médio** exige um modelo probabilístico da entrada. Num `HashMap` assume-se hash bem distribuído; com chaves adversárias degrada (ver módulo de hash).",
    ] },
    { t: 'bigo' },
    { t: 'h', text: 'Como ler a complexidade de código' },
    { t: 'code', title: 'Quatro padrões de ciclos', code: `// 1) O(n): um ciclo
for (int i = 0; i < n; i++) work();

// 2) O(n²): ciclos aninhados independentes
for (int i = 0; i < n; i++)
    for (int j = 0; j < n; j++) work();

// 3) O(n²) também: j depende de i => soma 0+1+...+(n-1) = n(n-1)/2
for (int i = 0; i < n; i++)
    for (int j = 0; j < i; j++) work();

// 4) O(log n): o passo cresce geometricamente
for (int i = 1; i < n; i *= 2) work();` },
    { t: 'callout', tone: 'trap', title: 'Custo escondido', text: "`s += x` dentro de um ciclo sobre `String` é O(n²) no total, porque cada concatenação copia o prefixo. Usa `StringBuilder`. Da mesma forma, `list.contains(x)` dentro de um ciclo sobre a mesma lista é O(n²); transforma a lista num `HashSet` antes." },
    { t: 'h', text: 'Complexidade de espaço e o custo real de memória na JVM' },
    { t: 'p', text: "Um `int[]` guarda 4 bytes por elemento. Um `List<Integer>` guarda referências para objectos `Integer` separados: tipicamente 4 a 8 bytes por referência mais 16 bytes por objecto (cabeçalho + valor, com alinhamento a 8). Para 10 milhões de inteiros, a diferença é de ~40 MB contra várias centenas de MB, além de pior localidade de cache. Os números exactos dependem de compressed oops e da versão da JVM; mede com JOL (Java Object Layout) antes de afirmares." },
    { t: 'complexity', title: 'Coleções do JDK que vais usar nos módulos seguintes', rows: [
      { op: '`ArrayList.get(i)` / `add(e)` no fim', avg: 'O(1)', worst: 'O(n)', note: 'add: amortizado O(1); pior caso é o redimensionamento' },
      { op: '`ArrayList.add(0, e)` / `remove(0)`', avg: 'O(n)', worst: 'O(n)', note: 'desloca elementos' },
      { op: '`LinkedList.get(i)`', avg: 'O(n)', worst: 'O(n)', note: 'raramente a melhor escolha; prefere `ArrayDeque`' },
      { op: '`ArrayDeque.addFirst/pollLast`', avg: 'O(1)', worst: 'O(1)', note: 'amortizado; array circular' },
      { op: '`HashMap.get/put`', avg: 'O(1)', worst: 'O(log n)', note: 'colisões em árvore vermelho-preta desde Java 8 (chaves `Comparable`)' },
      { op: '`TreeMap.get/put`', avg: 'O(log n)', worst: 'O(log n)', note: 'árvore vermelho-preta; mantém ordem' },
      { op: '`PriorityQueue.offer/poll`', avg: 'O(log n)', worst: 'O(log n)', note: '`peek` O(1); `remove(Object)` O(n)' },
    ] },
    { t: 'callout', tone: 'tip', title: 'Medir', text: "Para comparar duas implementações usa JMH (Java Microbenchmark Harness), não `System.nanoTime` num `main`. O JIT, o aquecimento e a eliminação de código morto invalidam medições ingénuas. O laboratório deste tutorial inclui um benchmark JMH." },
    { t: 'h', text: 'Análise amortizada: a conta por trás do O(1) do add' },
    { t: 'p', text: "Amortizado **não** é «em média com sorte». É uma garantia determinística sobre uma sequência: `m` operações custam no máximo `m·c` no total, mesmo que uma delas isolada seja cara. Não envolve probabilidades nem pressupostos sobre a entrada." },
    { t: 'list', items: [
      "**Método agregado**: num array que duplica, as cópias acontecem com tamanhos 1, 2, 4, …, até menos de `n`. A soma 1 + 2 + 4 + … < 2n. Logo `n` inserções custam menos de `n` (escritas) + `2n` (cópias) = `3n`: O(1) por inserção.",
      "**Método do banqueiro**: cobra 3 moedas por `add`. Uma paga a escrita; duas ficam guardadas no elemento. Quando o array enche, metade dos elementos entrou depois do último redimensionamento e traz 2 moedas cada, o que chega para copiar todos. O saldo nunca fica negativo.",
      "**Porque +10 falha**: com crescimento aditivo as cópias têm tamanhos 10, 20, 30, …, n: uma série aritmética com soma Θ(n²/10). O custo por inserção passa a O(n).",
    ] },
    { t: 'callout', tone: 'trap', title: 'Amortizado, esperado e pior caso são garantias diferentes', text: "**Pior caso**: vale para cada operação. **Amortizado**: vale para a soma de uma sequência; uma operação pode demorar O(n). **Esperado**: média sobre escolhas aleatórias do algoritmo (pivô do quicksort) ou sobre um modelo da entrada (hash uniforme). Num serviço com requisitos de latência no percentil 99, o pico O(n) de um redimensionamento amortizado conta: dimensiona a estrutura de raiz (`new ArrayList<>(n)`, `HashMap.newHashMap(n)`)." },
    { t: 'h', text: 'Recorrências: ler o custo de código recursivo' },
    { t: 'p', text: "O custo de uma função recursiva escreve-se como uma recorrência: quantas chamadas faz, com que tamanho, e quanto trabalho faz fora delas. Meia dúzia de formas cobrem quase tudo o que aparece neste tutorial." },
    { t: 'list', items: [
      "`T(n) = T(n/2) + O(1)` → **O(log n)**. Pesquisa binária: deita fora metade em cada passo.",
      "`T(n) = T(n/2) + O(n)` → **O(n)**. Quickselect em média: n + n/2 + n/4 + … < 2n.",
      "`T(n) = 2T(n/2) + O(n)` → **O(n log n)**. Merge sort: log n níveis, cada um com trabalho total n.",
      "`T(n) = 2T(n/2) + O(1)` → **O(n)**. Percorrer uma árvore binária: o trabalho está nas folhas.",
      "`T(n) = T(n−1) + O(n)` → **O(n²)**. Quicksort com o pior pivô possível.",
      "`T(n) = 2T(n−1) + O(1)` → **O(2ⁿ)**. Enumerar subconjuntos; é também um limite superior para o Fibonacci recursivo ingénuo.",
    ] },
    { t: 'p', text: "A intuição do **teorema mestre** é comparar o trabalho na raiz com o trabalho nas folhas da árvore de recursão. Se cada nível faz o mesmo trabalho, multiplica-se pelo número de níveis (merge sort). Se o trabalho encolhe geometricamente a cada nível, domina a raiz (quickselect). Se cresce, dominam as folhas (percurso de árvore). Não te esqueças do **espaço**: a profundidade da recursão ocupa pilha de chamadas, O(log n) no merge sort e O(n) numa recursão linear." },
    { t: 'h', text: 'Das restrições ao algoritmo' },
    { t: 'p', text: "Um computador actual executa algo entre 10⁸ e 10⁹ operações simples por segundo. Com esse número e o limite de `n` do enunciado, deduz-se a complexidade que o problema admite antes de escrever uma linha. É a estimativa que um entrevistador espera ouvir em voz alta." },
    { t: 'list', items: [
      "`n ≤ 20`: O(2ⁿ) ou O(n·2ⁿ) passa (subconjuntos, DP com bitmask).",
      "`n ≤ 500`: O(n³) passa (Floyd-Warshall, DP sobre intervalos).",
      "`n ≤ 5 000`: O(n²) passa (DP em duas dimensões, todos os pares).",
      "`n ≤ 10⁶`: precisa de O(n log n) ou O(n) (ordenar, heap, hash, dois ponteiros).",
      "`n ≤ 10⁸`: só O(n) com constante pequena, sobre primitivos.",
      "`n` até 10¹⁸: O(log n) ou O(1) (pesquisa binária na resposta, exponenciação rápida, fórmula fechada).",
    ] },
    { t: 'h', text: 'As constantes que o Big-O esconde na JVM' },
    { t: 'list', items: [
      "**Localidade de cache**: percorrer memória contígua é muito mais barato do que seguir referências espalhadas pelo heap. É a razão prática para preferir `ArrayList`/`ArrayDeque` a `LinkedList` e `int[]` a `List<Integer>`.",
      "**Boxing**: `Integer`, `Long` e companhia são objectos. Um `Map<Integer, Integer>` aloca por entrada; para domínios pequenos e densos, um `int[]` indexado pela chave faz o mesmo sem alocar.",
      "**Alocação e GC**: alocar é barato, mas objectos que sobrevivem custam ao colector. Criar um objecto temporário por elemento num ciclo quente é um custo O(n) que não aparece na análise.",
      "**Aquecimento do JIT**: o código começa interpretado e só é compilado depois de aquecer. Medir as primeiras iterações mede o interpretador, não o teu algoritmo.",
    ] },
    { t: 'code', title: 'Mesma complexidade, custos reais diferentes', code: `// int[][] em Java é um array de referências para linhas (cada linha é um int[] contíguo).
long sumByRows(int[][] m) {            // percorre cada linha de seguida: amigo da cache
    long s = 0;
    for (int r = 0; r < m.length; r++)
        for (int c = 0; c < m[r].length; c++) s += m[r][c];
    return s;
}

long sumByCols(int[][] m) {            // salta de linha em linha a cada acesso: mais cache misses
    long s = 0;
    for (int c = 0; c < m[0].length; c++)
        for (int r = 0; r < m.length; r++) s += m[r][c];
    return s;
}
// Ambas são O(linhas × colunas). Para matrizes que não cabem na cache, a segunda é visivelmente mais lenta.` },
    { t: 'callout', tone: 'info', title: 'Ligação aos módulos seguintes', text: "A análise amortizada volta no array dinâmico (módulo de arrays), na pilha monótona (pilhas e filas), no rehash do `HashMap` e no Union-Find. As recorrências voltam na ordenação e na programação dinâmica. Sempre que vires «O(1) amortizado» pergunta: qual é a operação cara, e porque é que é rara?" },
    { t: 'usecase', title: 'Pesquisa de restaurantes no Pede Aqui', context: 'Marketplace com 40 000 restaurantes e 2 000 pedidos de pesquisa por segundo em hora de ponta.', problem: 'A primeira versão filtrava a lista completa por nome para cada pedido: 40 000 comparações de strings por pedido, 80 milhões por segundo, CPU saturada.', solution: 'Índice invertido em memória (HashMap de termo para lista de ids) para pesquisas exactas, e uma trie para prefixos (módulo de trie). Custo por pedido passa de O(N·L) para O(L + k), com L o tamanho do termo e k o número de resultados.', rejected: ['Base de dados com `LIKE \'%x%\'`: não usa índice B-tree e faz varrimento completo.', 'Cache de resultados por consulta: ajuda em consultas repetidas, não em consultas novas; complementa, não substitui.'], result: 'O ganho vem de mudar a ordem de grandeza, não de micro-optimizar o ciclo.' },
    { t: 'interview', level: 'Fácil', title: 'Existe algum duplicado?', statement: "Dado `int[] nums`, devolve `true` se algum valor aparece pelo menos duas vezes. Começa pela solução óbvia e melhora-a.", steps: [
      { title: 'Força bruta e o seu custo', text: "Comparar todos os pares: dois ciclos, O(n²) tempo, O(1) espaço. Para n = 10^5 são ~5×10^9 comparações: demasiado lento. Dizer isto em voz alta mostra que sabes estimar antes de codificar.", code: `boolean hasDup(int[] a) {
    for (int i = 0; i < a.length; i++)
        for (int j = i + 1; j < a.length; j++)
            if (a[i] == a[j]) return true;
    return false;
}` },
      { title: 'Trocar tempo por espaço: HashSet', text: "O que preciso repetidamente é «já vi este valor?». Isso é uma pesquisa por pertença: `HashSet` responde em O(1) médio. `add` devolve `false` se o elemento já existia, o que junta a pesquisa e a inserção.", code: `boolean hasDup(int[] a) {
    var seen = new HashSet<Integer>(a.length * 2);
    for (int x : a) if (!seen.add(x)) return true;
    return false;
}` },
      { title: 'Alternativa sem memória extra: ordenar', text: "Se o espaço for a restrição: copia e ordena (O(n log n)) e compara vizinhos. Troca tempo médio melhor por espaço O(1) (ou O(n) se não puderes alterar o original).", code: `boolean hasDup(int[] a) {
    int[] c = a.clone();
    Arrays.sort(c);              // dual-pivot quicksort para primitivos
    for (int i = 1; i < c.length; i++)
        if (c[i] == c[i - 1]) return true;
    return false;
}` },
      { title: 'Escolher e justificar', text: "Sem restrições, HashSet: O(n) tempo, O(n) espaço. Com memória limitada, ordenação. Menciona o boxing de `Integer` e, se os valores estiverem num intervalo pequeno conhecido, um `boolean[]` ou `BitSet` evita-o." },
    ], complexity: 'HashSet: O(n) tempo médio, O(n) espaço. Ordenação: O(n log n) tempo, O(1) espaço extra se alterares o array.', followups: ['E se os números forem 1..n e puderes alterar o array? (marcação por sinal, O(1) espaço)', 'E se o input não couber em memória? (ordenação externa ou Bloom filter para pré-filtro)'] },
    { t: 'interview', level: 'Médio', title: 'Potência rápida: pow(x, n)', statement: "Implementa `pow(double x, int n)` sem usar `Math.pow`. `n` pode ser negativo e pode ser `Integer.MIN_VALUE`.", steps: [
      { title: 'Linha de base e o seu custo', text: "Multiplicar `x` por si próprio `n` vezes: O(n). Com `n` perto de 2³¹ são dois mil milhões de multiplicações. O limite de `n` diz logo que se espera O(log n)." },
      { title: 'Reduzir o problema a metade', text: "`x^n = (x²)^(n/2)` se `n` é par, e `x · (x²)^((n−1)/2)` se é ímpar. A recorrência é `T(n) = T(n/2) + O(1)`: O(log n)." },
      { title: 'Versão iterativa pelos bits do expoente', text: "Percorre os bits de `n` do menos significativo para o mais significativo. `x` vai sendo elevado ao quadrado (x, x², x⁴, …); sempre que o bit actual é 1, multiplica-se o resultado pela potência corrente.", code: `static double pow(double x, int n) {
    long e = n;                         // long: -Integer.MIN_VALUE não cabe em int
    if (e < 0) { x = 1 / x; e = -e; }
    double r = 1;
    while (e > 0) {
        if ((e & 1) == 1) r *= x;       // este bit do expoente está activo
        x *= x;                         // x, x², x⁴, x⁸, ...
        e >>= 1;
    }
    return r;
}` },
      { title: 'Casos limite a dizer em voz alta', text: "`n = 0` devolve 1. `n` negativo inverte a base. `-n` com `n = Integer.MIN_VALUE` dá overflow em `int`, por isso o expoente passa para `long` antes de negar. O ciclo corre no máximo 32 vezes." },
    ], complexity: 'O(log n) tempo, O(1) espaço. A versão recursiva usa O(log n) de pilha.', followups: ['Como calcular `x^n mod m` com inteiros? (o mesmo ciclo com `%` em cada multiplicação e `long` para não transbordar)', 'Onde mais aparece a ideia? (potência de matrizes para Fibonacci em O(log n), binary lifting em árvores)'] },
    { t: 'quiz', questions: [
      { q: 'Qual a complexidade de `for (i=0;i<n;i++) for (j=0;j<i;j++)`?', options: ['O(n)', 'O(n log n)', 'O(n²)', 'O(2ⁿ)'], answer: 2, why: 'A soma 0+1+…+(n-1) = n(n-1)/2, que é Θ(n²). A constante 1/2 desaparece em Big-O.' },
      { q: '`ArrayList.add` é O(1) amortizado porque…', options: ['nunca copia', 'o array cresce geometricamente, pelo que as cópias raras se diluem em muitas inserções baratas', 'usa lista ligada por baixo', 'o JIT elimina a cópia'], answer: 1, why: 'Crescimento de ~1,5× (no `ArrayList` do OpenJDK) torna a soma das cópias linear no número de inserções.' },
      { q: 'Quando é Big-O insuficiente para escolher entre duas soluções O(n)?', options: ['Nunca', 'Quando as constantes e a localidade de memória diferem (ex.: `int[]` contra `List<Integer>`)', 'Só em programação funcional', 'Só com recursão'], answer: 1, why: 'A ordem de grandeza ignora constantes; em Java, boxing e cache misses podem dar ordens de magnitude de diferença prática.' },
      { q: 'Qual a solução de `T(n) = 2T(n/2) + O(n)`?', options: ['O(n)', 'O(n log n)', 'O(n²)', 'O(log n)'], answer: 1, why: 'A árvore de recursão tem log n níveis e cada nível soma trabalho n. É a recorrência do merge sort.' },
      { q: 'Uma operação com custo O(1) amortizado…', options: ['nunca demora mais do que uma constante', 'pode demorar O(n) numa chamada isolada, mas uma sequência de m chamadas custa O(m) no total', 'é O(1) apenas se a entrada for aleatória', 'depende da qualidade da função de hash'], answer: 1, why: 'Amortizado é uma garantia sobre a soma da sequência, sem probabilidades. O pico existe e conta para a latência de cauda.' },
    ] },
    { t: 'sources', items: [
      { label: 'MIT 6.006 Introduction to Algorithms (OpenCourseWare)', url: 'https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/' },
      { label: 'Java SE 25 API (java.util)', url: 'https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/package-summary.html' },
      { label: 'Sedgewick & Wayne, Algorithms 4th ed. (algs4)', url: 'https://algs4.cs.princeton.edu/' },
      { label: 'Cormen et al., Introduction to Algorithms (CLRS), MIT Press', url: 'https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/' },
      { label: 'JMH (OpenJDK Code Tools)', url: 'https://github.com/openjdk/jmh' },
      { label: 'JOL, Java Object Layout', url: 'https://github.com/openjdk/jol' },
    ] },
  ],
}
