import type { Module } from '../types'
export const m06: Module = {
  id: 'ordenacao', part: 'Parte 2 · Ordenação e pesquisa', title: 'Ordenação, pesquisa binária e quickselect', icon: '🔀', minutes: 60,
  summary: 'Merge, quick e insertion sort; estabilidade; lower bound; k-ésimo menor em O(n).',
  blocks: [
    { t: 'p', text: "Ordenar por comparações tem um limite inferior de Ω(n log n): uma árvore de decisão com n! folhas tem altura ≥ log₂(n!) ≈ n log n. Para chaves inteiras de domínio limitado, counting/radix sort quebram esse limite por não compararem." },
    { t: 'viz', title: 'Algoritmos de ordenação passo a passo', caption: 'Compara o número de passos: insertion e bubble crescem como n², merge e quick como n log n.', variants: [
      { label: 'Bubble', kind: 'sort-bubble' }, { label: 'Insertion', kind: 'sort-insertion' }, { label: 'Merge', kind: 'sort-merge' }, { label: 'Quick', kind: 'sort-quick' },
    ] },
    { t: 'complexity', title: 'Comparação', rows: [
      { op: 'Insertion sort', avg: 'O(n²)', worst: 'O(n²)', note: 'O(n) em quase ordenado; estável; ótimo para n pequeno' },
      { op: 'Merge sort', avg: 'O(n log n)', worst: 'O(n log n)', note: 'estável; O(n) espaço' },
      { op: 'Quicksort', avg: 'O(n log n)', worst: 'O(n²)', note: 'in-place; instável; pivô aleatório/mediana de 3' },
      { op: 'Heapsort', avg: 'O(n log n)', worst: 'O(n log n)', note: 'in-place; instável; pior localidade de cache' },
    ] },
    { t: 'h', text: 'O que o JDK usa (e porquê)' },
    { t: 'list', items: [
      "`Arrays.sort(int[])` e restantes primitivos: **dual-pivot quicksort** (Yaroslavskiy). Não precisa de estabilidade, porque dois `int` iguais são indistinguíveis.",
      "`Arrays.sort(Object[])`, `Collections.sort` e `List.sort`: **TimSort** (híbrido merge + insertion que explora corridas já ordenadas). **Estável**: objectos iguais pela chave mantêm a ordem relativa. Essencial para ordenar por vários critérios em passagens sucessivas.",
      "`Arrays.parallelSort` divide em fatias e funde com ForkJoin; só compensa para arrays grandes.",
    ] },
    { t: 'src', ref: 'Sorts.mergeSort', title: 'Merge sort estável (com buffer auxiliar)' },
    { t: 'callout', tone: 'trap', title: 'Overflow no ponto médio', text: "`(lo + hi) / 2` rebenta com `int` quando lo+hi > 2³¹−1: o famoso bug que esteve anos na pesquisa binária do JDK. Usa `lo + (hi - lo) / 2` ou `(lo + hi) >>> 1`." },
    { t: 'h', text: 'Pesquisa binária: pensa em invariantes' },
    { t: 'viz', title: 'Pesquisa binária', variants: [{ label: 'Pesquisa binária', kind: 'binsearch' }] },
    { t: 'src', ref: 'Sorts.binarySearch', title: 'lower bound: primeira posição com a[i] >= x' },
    { t: 'p', text: "Com intervalo semiaberto `[lo, hi)` e a invariante «tudo antes de `lo` é < x; tudo a partir de `hi` é ≥ x», a única decisão é `a[mid] < x ? lo = mid+1 : hi = mid`. Todas as variantes (primeira ocorrência, última, inserção, contagem) derivam do lower bound. A mesma ideia resolve «pesquisa binária na resposta»: procurar o menor valor `x` para o qual uma condição monótona passa a ser verdadeira." },
    { t: 'h', text: 'Quickselect: k-ésimo menor sem ordenar tudo' },
    { t: 'src', ref: 'Sorts.quickselect', title: 'quickselect, O(n) esperado' },
    { t: 'callout', tone: 'info', title: 'Porque o quickselect é O(n) e não O(n log n)', text: "O quicksort desce para **os dois** lados da partição: `T(n) = 2T(n/2) + O(n)`. O quickselect desce só para **um**: `T(n) = T(n/2) + O(n)` em média, e a soma n + n/2 + n/4 + … é inferior a 2n. Com pivô aleatório, a probabilidade de o pivô cair na metade central é 1/2, pelo que em média bastam duas partições para reduzir o problema a 3/4: continua a ser uma série geométrica." },
    { t: 'h', text: 'TimSort por dentro' },
    { t: 'list', items: [
      "Procura **corridas** (runs) naturais: sequências já crescentes, ou **estritamente** decrescentes, que inverte no sítio. A exigência de «estritamente» é o que mantém a estabilidade: inverter elementos iguais trocaria a sua ordem.",
      "Corridas curtas são estendidas até um comprimento mínimo (entre 16 e 32 no JDK) com **insertion sort binário**. Arrays com menos de 32 elementos são ordenados só assim, sem nenhuma fusão.",
      "As corridas vão para uma pilha e são fundidas mantendo invariantes sobre os comprimentos, de modo que as fusões sejam equilibradas e a pilha fique com altura logarítmica.",
      "Na fusão, quando um dos lados «ganha» muitas vezes seguidas, entra em **modo galope**: salta por pesquisa exponencial em vez de comparar um a um.",
      "Resultado: O(n) em dados já ordenados ou invertidos, O(n log n) no pior caso, e muito poucas comparações em dados reais, que raramente são aleatórios (listas quase ordenadas, concatenação de blocos ordenados). O espaço auxiliar é no máximo n/2 referências.",
    ] },
    { t: 'code', title: 'Comparadores: o erro que o TimSort denuncia', code: `// ERRADO: a subtracção transborda. Com a = 2_000_000_000 e b = -2_000_000_000 dá negativo.
orders.sort((a, b) -> a.total() - b.total());

// CORRECTO
orders.sort((a, b) -> Integer.compare(a.total(), b.total()));
orders.sort(Comparator.comparingInt(Order::total));

// Um comparador incoerente (não transitivo, ou com sgn(compare(a,b)) != -sgn(compare(b,a)))
// pode fazer o TimSort lançar:
//   IllegalArgumentException: Comparison method violates its general contract!
// Só acontece com certos dados: passa nos testes e rebenta em produção.` },
    { t: 'h', text: 'Estabilidade na prática: ordenar por vários critérios' },
    { t: 'p', text: "Uma ordenação estável permite compor critérios em passagens: ordena primeiro pelo critério **menos** importante e depois, de forma estável, pelo mais importante. Os empates no critério principal ficam na ordem deixada pela passagem anterior. É assim que funciona o «clicar em várias colunas» de uma folha de cálculo e o radix sort LSD." },
    { t: 'code', title: 'Duas passagens estáveis equivalem a um comparador composto', code: `record Courier(String name, String zone, double rating) {}

// Duas passagens: primeiro o critério secundário, depois o principal (List.sort é estável)
couriers.sort(Comparator.comparingDouble(Courier::rating).reversed());
couriers.sort(Comparator.comparing(Courier::zone));

// Equivalente numa só passagem:
couriers.sort(Comparator.comparing(Courier::zone)
        .thenComparing(Comparator.comparingDouble(Courier::rating).reversed()));` },
    { t: 'h', text: 'Quicksort: partição, pivô e pior caso' },
    { t: 'list', items: [
      "**O pior caso é o pivô ser sempre um extremo**: a partição divide em 0 e n−1 e a recorrência passa a `T(n) = T(n−1) + O(n)` = O(n²). Com o pivô fixo no primeiro elemento, isto acontece precisamente com entrada já ordenada, o caso mais comum na prática.",
      "**Pivô aleatório** ou **mediana de três** tornam o pior caso improvável para qualquer entrada fixa. Sem aleatoriedade, um adversário que conheça o algoritmo consegue construir a entrada má.",
      "**Muitos duplicados**: a partição em dois lados degrada (tudo igual ao pivô vai para o mesmo lado). A partição em **três vias** (menores, iguais, maiores) resolve e é O(n) quando há poucos valores distintos.",
      "**Pilha**: recursão ingénua pode ter profundidade O(n) no pior caso. Recorrer primeiro ao lado menor e iterar sobre o maior limita a pilha a O(log n).",
      "**O que o JDK faz para `int[]`**: dual-pivot quicksort com dois pivôs e três partições, insertion sort para segmentos pequenos, e nas versões recentes detecção de corridas já ordenadas e recurso a heapsort quando a recursão degenera, o que garante O(n log n) no pior caso.",
    ] },
    { t: 'code', title: 'Partição em três vias (bandeira holandesa, Dijkstra)', code: `static void sort3(int[] a, int lo, int hi) {            // ordena a[lo..hi]
    if (lo >= hi) return;
    int p = a[lo + (hi - lo) / 2];
    int lt = lo, i = lo, gt = hi;
    // invariante: a[lo..lt-1] < p, a[lt..i-1] == p, a[gt+1..hi] > p
    while (i <= gt) {
        if (a[i] < p)      swap(a, lt++, i++);
        else if (a[i] > p) swap(a, i, gt--);            // não avança i: o que veio de gt ainda não foi visto
        else               i++;
    }
    sort3(a, lo, lt - 1);
    sort3(a, gt + 1, hi);
}
static void swap(int[] a, int i, int j) { int t = a[i]; a[i] = a[j]; a[j] = t; }` },
    { t: 'h', text: 'Ordenar sem comparar: counting e radix sort' },
    { t: 'p', text: "O limite Ω(n log n) só vale para algoritmos que apenas **comparam** chaves. Se as chaves são inteiros num intervalo `[0, k)`, podem usar-se como índices. O **counting sort** conta as ocorrências de cada valor, transforma as contagens em posições iniciais (um prefix sum) e escreve cada elemento no seu lugar: O(n + k) tempo e espaço, e estável. O **radix sort LSD** aplica um counting sort estável a cada dígito, do menos para o mais significativo: O(d·(n + b)) para `d` dígitos em base `b`." },
    { t: 'code', title: 'Counting sort estável', code: `static int[] countingSort(int[] a, int k) {             // valores em [0, k)
    int[] count = new int[k + 1];
    for (int x : a) count[x + 1]++;
    for (int v = 0; v < k; v++) count[v + 1] += count[v];   // count[v] = primeira posição do valor v
    int[] out = new int[a.length];
    for (int x : a) out[count[x]++] = x;                    // percorrer pela ordem original: estável
    return out;
}` },
    { t: 'callout', tone: 'tip', title: 'Quando compensa', text: "Quando `k` é da ordem de `n` ou menor: idades, horas do dia, ids de zona, notas de 1 a 5, bytes. Ordenar 1 milhão de pedidos pela hora (24 valores) com counting sort é uma passagem linear. Com chaves de 64 bits arbitrárias e `n` pequeno, o `Arrays.sort` ganha: o radix faz várias passagens e precisa de memória auxiliar." },
    { t: 'complexity', title: 'Para além das comparações', rows: [
      { op: 'TimSort (`List.sort`, objectos)', avg: 'O(n log n)', worst: 'O(n log n)', note: 'O(n) em entrada ordenada; estável; até n/2 de espaço' },
      { op: 'Dual-pivot quicksort (`Arrays.sort`, primitivos)', avg: 'O(n log n)', worst: 'O(n log n)', note: 'instável; in-place; pior caso garantido nas versões recentes do JDK' },
      { op: 'Counting sort', avg: 'O(n + k)', worst: 'O(n + k)', note: 'chaves inteiras em [0, k); estável' },
      { op: 'Radix sort LSD', avg: 'O(d·(n + b))', worst: 'O(d·(n + b))', note: 'd dígitos em base b; estável' },
      { op: 'Quickselect', avg: 'O(n)', worst: 'O(n²)', note: 'k-ésimo sem ordenar; pivô aleatório' },
    ] },
    { t: 'h', text: 'Pesquisa binária: variantes e armadilhas' },
    { t: 'list', items: [
      "**Upper bound** (primeira posição com `a[i] > x`): muda só a condição para `a[mid] <= x ? lo = mid + 1 : hi = mid`. Para inteiros é também `lowerBound(x + 1)`.",
      "**Contar ocorrências** de `x`: `upperBound(x) − lowerBound(x)`. **Última ocorrência**: `upperBound(x) − 1`. **Maior valor ≤ x** (floor): posição `upperBound(x) − 1`.",
      "`Arrays.binarySearch` devolve o índice se encontrar e `−(ponto de inserção) − 1` se não. Com duplicados **não garante qual** das ocorrências devolve; se precisas da primeira, usa o lower bound.",
      "`Collections.binarySearch` numa `LinkedList` faz O(log n) comparações mas O(n) passos de travessia: a pesquisa binária precisa de acesso aleatório.",
      "A pré-condição é a **monotonia**, não a ordenação em si: basta um predicado que seja falso até certo ponto e verdadeiro daí em diante. É o que permite pesquisar na resposta, em arrays rodados e em funções.",
      "Sobre números reais não há «primeiro índice»: itera um número fixo de vezes (por exemplo 60) ou até o intervalo ser menor que a tolerância.",
    ] },
    { t: 'usecase', title: 'Ordenar a lista de restaurantes por critérios múltiplos', context: 'A app permite ordenar por distância, depois por avaliação, depois por tempo de preparação.', problem: 'Ordenar com um único comparador complicado é frágil, e a ordem de empate tem de ser previsível para o utilizador.', solution: '`List.sort` com `Comparator.comparingDouble(Restaurant::distance).thenComparing(Restaurant::rating, reverseOrder()).thenComparingInt(Restaurant::prepMinutes)`. TimSort estável garante empates reprodutíveis.', rejected: ['Ordenação por SQL a cada pedido sem índice composto: lenta; com índice, só compensa para ordenações fixas.', '`Arrays.sort` sobre primitivos paralelos: perde-se a associação entre campos.'] },
    { t: 'interview', level: 'Médio', title: 'K-ésimo maior elemento', statement: 'Devolve o k-ésimo maior elemento de `int[]` (1-indexado) sem ordenar tudo, se possível.', steps: [
      { title: 'Linha de base', text: "Ordenar e indexar: O(n log n). É correcta; digo-o e passo à frente." },
      { title: 'Heap de tamanho k', text: "Min-heap com os k maiores vistos: a raiz é o k-ésimo maior. O(n log k) tempo, O(k) espaço, funciona em fluxo." },
      { title: 'Quickselect', text: "Partir como no quicksort, mas só descer para o lado onde está o índice alvo. Em média n + n/2 + n/4 … = O(n). O k-ésimo maior é o `(n-k)`-ésimo menor (índice base 0)." },
      { title: 'Código', text: 'Pivô aleatório evita entrada adversária ou já ordenada.', ref: 'Sorts.quickselect' },
      { title: 'Escolha e risco', text: "Se o array cabe em memória e é conhecido: quickselect. Se for um fluxo ou k pequeno: heap. O pior caso do quickselect é O(n²); mediana das medianas dá O(n) garantido mas com constante alta, raramente vale a pena." },
    ], complexity: 'Quickselect O(n) esperado, O(n²) pior; heap O(n log k).', followups: ['Como lidas com duplicados? (a partição de Hoare já os divide)', 'Mediana de um fluxo? (duas heaps, módulo 8)'] },
    { t: 'interview', level: 'Médio', title: 'Pesquisa binária na resposta', statement: 'Um estafeta tem de entregar `n` encomendas em `d` dias, pesos em ordem fixa, e cada dia transporta no máximo `C` kg. Qual a menor capacidade `C` que permite entregar tudo em `d` dias?', steps: [
      { title: 'Reconhecer a monotonia', text: "Se `C` funciona, qualquer `C' > C` também. Existe um limiar: o problema é «achar o menor C com `ok(C)` verdadeiro». É pesquisa binária sobre o espaço de respostas." },
      { title: 'Limites', text: "`lo = max(pesos)` (cada encomenda tem de caber), `hi = sum(pesos)` (um dia chega)." },
      { title: 'Função de verificação', text: "`ok(C)`: simulação gananciosa; acumular pesos até exceder C, então novo dia. O(n)." },
      { title: 'Código', text: 'Lower bound sobre a capacidade.', ref: 'Sorts.minCapacity' },
    ], complexity: 'O(n · log(soma − max)) tempo, O(1) espaço.', followups: ['Mesma ideia: dividir páginas de livros, koko eating bananas, split array largest sum.'] },
    { t: 'interview', level: 'Médio', title: 'Pesquisa num array ordenado e rodado', statement: 'Um array ordenado de inteiros distintos foi rodado num ponto desconhecido (ex.: `[4,5,6,7,0,1,2]`). Devolve o índice de `x`, ou −1, em O(log n).', steps: [
      { title: 'O que se perdeu e o que ficou', text: "O array inteiro já não está ordenado, por isso a comparação `a[mid] < x` deixou de dizer para que lado ir. Mas ficou uma propriedade: ao cortar a meio, **pelo menos uma das metades está ordenada**, porque o ponto de rotação só pode estar numa delas." },
      { title: 'Decidir qual metade está ordenada', text: "Se `a[lo] <= a[mid]`, a metade esquerda `[lo, mid]` está ordenada; caso contrário está a direita `[mid, hi]`. É uma comparação O(1)." },
      { title: 'Usar a metade ordenada como teste', text: "Numa metade ordenada sei testar pertença por intervalo: `x` está lá se e só se ficar entre os extremos. Se estiver, continuo nessa metade; se não, vou para a outra. Em qualquer dos casos deito fora metade.", code: `static int searchRotated(int[] a, int x) {
    int lo = 0, hi = a.length - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == x) return mid;
        if (a[lo] <= a[mid]) {                                   // esquerda ordenada
            if (a[lo] <= x && x < a[mid]) hi = mid - 1; else lo = mid + 1;
        } else {                                                 // direita ordenada
            if (a[mid] < x && x <= a[hi]) lo = mid + 1; else hi = mid - 1;
        }
    }
    return -1;
}` },
      { title: 'Verificar', text: "`[4,5,6,7,0,1,2]`, x = 0: mid = 3 (7); esquerda `[4..7]` ordenada e 0 não está lá, logo `lo = 4`. mid = 5 (1); esquerda `[0,1]` ordenada e 0 está lá, logo `hi = 4`. mid = 4: encontrado. O `<=` em `a[lo] <= a[mid]` trata o caso `lo == mid` (intervalo de dois elementos)." },
    ], complexity: 'O(log n) tempo, O(1) espaço.', followups: ['E com duplicados? (quando `a[lo] == a[mid] == a[hi]` não dá para decidir: avança `lo` e recua `hi`; o pior caso passa a O(n))', 'Como achar só o ponto de rotação, isto é, o mínimo? (pesquisa binária comparando `a[mid]` com `a[hi]`)'] },
    { t: 'quiz', questions: [
      { q: 'Porque o JDK usa TimSort (estável) para objectos mas quicksort de duplo pivô para `int[]`?', options: ['TimSort não funciona com primitivos', 'Para primitivos a estabilidade é irrelevante; para objectos, preservar a ordem relativa de iguais importa', 'Quicksort é sempre mais rápido', 'Por compatibilidade com Java 1.0'], answer: 1, why: 'Dois `int` iguais são indistinguíveis; dois objectos iguais pela chave podem diferir noutros campos.' },
      { q: 'Qual o invariante do lower bound em `[lo, hi)`?', options: ['a[lo] == x', 'tudo antes de lo é < x e tudo a partir de hi é >= x', 'hi - lo é par', 'a[mid] == x'], answer: 1, why: 'Ao terminar (lo == hi) a posição é o primeiro índice com valor >= x.' },
      { q: 'Porque é errado escrever o comparador `(a, b) -> a.total() - b.total()`?', options: ['Porque é lento', 'Porque a subtracção pode transbordar e inverter o sinal, violando o contrato do comparador', 'Porque não compila com `int`', 'Porque o TimSort não aceita lambdas'], answer: 1, why: 'Com valores de sinais opostos e grandes, a diferença não cabe em `int`. Usa `Integer.compare` ou `Comparator.comparingInt`.' },
      { q: 'Tens 5 milhões de pedidos para ordenar pela hora do dia (0 a 23). Qual a abordagem assintoticamente melhor?', options: ['Quicksort, O(n log n)', 'Counting sort, O(n + k) com k = 24', 'Heapsort', 'Insertion sort'], answer: 1, why: 'Com chaves inteiras num domínio pequeno não é preciso comparar: contam-se ocorrências e escrevem-se por ordem. O limite Ω(n log n) só se aplica a ordenação por comparações.' },
    ] },
    { t: 'sources', items: [
      { label: 'OpenJDK: TimSort.java (source)', url: 'https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/util/TimSort.java' },
      { label: 'Tim Peters, listsort.txt (descrição original do TimSort)', url: 'https://github.com/python/cpython/blob/main/Objects/listsort.txt' },
      { label: 'OpenJDK: DualPivotQuicksort.java (source)', url: 'https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/util/DualPivotQuicksort.java' },
      { label: 'Java SE 25: Arrays.sort (algoritmos)', url: 'https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/Arrays.html' },
      { label: 'Bloch, "Nearly All Binary Searches and Mergesorts are Broken" (2006)', url: 'https://research.google/blog/extra-extra-read-all-about-it-nearly-all-binary-searches-and-mergesorts-are-broken/' },
      { label: 'Sedgewick & Wayne, 2.3 Quicksort', url: 'https://algs4.cs.princeton.edu/23quicksort/' },
      { label: 'Hoare, "Algorithm 65: Find" (1961), origem do quickselect', url: 'https://dl.acm.org/doi/10.1145/366622.366647' },
    ] },
  ],
}
