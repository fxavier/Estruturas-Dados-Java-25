import type { Module } from '../types'
export const m13: Module = {
  id: 'range-queries', part: 'Parte 5 · Estruturas avançadas', title: 'Fenwick e árvore de segmentos: consultas por intervalo', icon: '📊', minutes: 60,
  summary: 'Somas e mínimos por intervalo com atualizações em O(log n), e quando escolher cada uma.',
  blocks: [
    { t: 'p', text: "Problema: um array que muda (updates pontuais) e que é consultado por intervalos (soma, mínimo, máximo). Prefix sums respondem em O(1) mas um update custa O(n); um array simples faz update O(1) mas a consulta custa O(n). Estas duas estruturas dão **O(log n) para ambos**." },
    { t: 'h', text: 'Árvore de Fenwick (Binary Indexed Tree)' },
    { t: 'p', text: "Guarda num array `BIT[1..n]` somas parciais: `BIT[i]` cobre `(i − lowbit(i), i]`, com `lowbit(i) = i & -i` (bit menos significativo a 1). Para a soma de prefixo sobe-se removendo bits (`i -= lowbit(i)`); para o update sobe-se somando (`i += lowbit(i)`)." },
    { t: 'viz', title: 'Fenwick: update(3, +2) e prefix(7)', variants: [{ label: 'Fenwick', kind: 'fenwick' }] },
    { t: 'src', ref: 'Fenwick', title: 'Fenwick em 12 linhas' },
    { t: 'h', text: 'Árvore de segmentos' },
    { t: 'p', text: "Árvore binária em que cada nó resume um intervalo (soma, mínimo, gcd… qualquer operação associativa). Uma consulta decompõe `[l, r]` em O(log n) nós completamente contidos. Com **lazy propagation** suporta também atualizações por intervalo (somar `d` a todos os elementos de `[l, r]`)." },
    { t: 'viz', title: 'Consulta de soma em [2, 6]', caption: 'Verde: nó totalmente dentro (contribui); azul: sobreposição parcial (desce); cinza: fora (ignora).', variants: [{ label: 'Segment tree', kind: 'segtree' }] },
    { t: 'src', ref: 'SegmentTree', title: 'Árvore de segmentos iterativa (bottom-up)' },
    { t: 'complexity', title: 'Quando escolher', rows: [
      { op: 'Prefix sums', avg: 'consulta O(1)', worst: 'update O(n)', note: 'dados estáticos' },
      { op: 'Fenwick', avg: 'consulta/update O(log n)', worst: 'O(log n)', note: 'somas (ou operações com inverso); poucas linhas; constantes baixas' },
      { op: 'Segment tree', avg: 'consulta/update O(log n)', worst: 'O(log n)', note: 'mín/máx/gcd; update por intervalo com lazy; mais memória (2n a 4n)' },
      { op: 'Sparse table', avg: 'consulta O(1)', worst: 'construção O(n log n)', note: 'mín/máx estáticos' },
    ] },
    { t: 'callout', tone: 'trap', title: 'Índices e convenções', text: "A Fenwick usa índices **base 1** (com base 0, `i & -i` dá 0 e o ciclo nunca termina). A segment tree iterativa usa intervalos semiabertos `[l, r)`. Misturar convenções é a causa mais comum de erros off-by-one; escolhe uma e documenta." },
    { t: 'h', text: 'Porque a Fenwick funciona: ler o índice em binário' },
    { t: 'p', text: "Cada posição `i` é responsável por um bloco de `lowbit(i)` elementos que termina em `i`. Um prefixo decompõe-se em blocos seguindo a escrita binária do índice. Exemplo: 13 = `1101`₂ = 8 + 4 + 1, por isso `prefix(13) = BIT[13] + BIT[12] + BIT[8]`, que cobrem `(12, 13]`, `(8, 12]` e `(0, 8]`. Há um bloco por cada bit a 1: no máximo `log₂ n + 1` somas." },
    { t: 'p', text: "O update faz o caminho inverso: tem de corrigir **todos os blocos que contêm a posição**. Somar `lowbit(i)` leva ao bloco seguinte, maior, que a contém. Para `i = 5` em `n = 16`: actualiza 5 (`0101`), 6 (`0110`), 8 (`1000`) e 16. `i & -i` isola o bit menos significativo porque, em complemento para dois, `-i` é `~i + 1`: os bits acima do último 1 ficam invertidos e o último 1 mantém-se." },
    { t: 'h', text: 'Construção em O(n) e pesquisa por descida' },
    { t: 'p', text: "Construir com `n` chamadas a `add` custa O(n log n). A construção linear aproveita a estrutura: cada posição entrega a sua soma ao **pai directo** (`i + lowbit(i)`), uma única vez. E como os blocos são potências de 2, é possível **descer** pela árvore para encontrar a posição em que a soma acumulada atinge um alvo, em O(log n), sem pesquisa binária por cima de `prefix` (que daria O(log² n))." },
    { t: 'code', title: 'Construção linear e pesquisa do prefixo', code: `// Construção O(n): cada posição empurra a sua soma para o pai directo
long[] bit = new long[n + 1];
for (int i = 1; i <= n; i++) {
    bit[i] += a[i - 1];
    int pai = i + (i & -i);
    if (pai <= n) bit[pai] += bit[i];
}

// Maior idx com prefix(idx) <= alvo (exige valores não negativos): O(log n)
int idx = 0;
for (int passo = Integer.highestOneBit(n); passo > 0; passo >>= 1)
    if (idx + passo <= n && bit[idx + passo] <= alvo) {
        idx += passo;
        alvo -= bit[idx];
    }` },
    { t: 'p', text: "A pesquisa por descida transforma a Fenwick numa tabela de frequências com **ordem estatística**: com `BIT[v]` = número de ocorrências do valor `v`, encontra-se o k-ésimo menor ou um percentil em O(log n). No painel do Pede Aqui: «em que minuto do dia se atingiu o pedido n.º 1 000?»." },
    { t: 'h', text: 'Truques com Fenwick' },
    { t: 'list', items: [
      "**Update por intervalo, consulta pontual**: guardar o **array de diferenças** na Fenwick. Somar `d` a `[l, r]` é `add(l, d)` e `add(r + 1, −d)`; o valor em `i` é `prefix(i)`.",
      "**Update por intervalo e soma por intervalo**: duas Fenwicks (uma para `d`, outra para `d · i`) reconstroem a soma de prefixo. Evita a segment tree com lazy quando a operação é soma.",
      "**Fenwick 2D**: dois ciclos aninhados, O(log² n) por operação; somas em rectângulos de uma grelha que muda.",
      "**Contar inversões / «quantos menores à direita»**: percorrer o array e usar a Fenwick como tabela de frequências dos valores já vistos. Com valores grandes, primeiro **comprimir coordenadas** (ordenar os valores distintos e trocar cada um pelo seu rank).",
    ] },
    { t: 'h', text: 'Segment tree por dentro' },
    { t: 'p', text: "A versão iterativa do laboratório guarda as folhas em `tree[n .. 2n)` e cada nó interno `i` resume os filhos `2i` e `2i + 1`: 2n posições, sem recursão. A versão recursiva (nó 1 = intervalo todo, filhos `2·nó` e `2·nó + 1`) costuma alocar `4n` para ser segura quando `n` não é potência de 2; gasta mais, mas é a base natural para lazy propagation e para descer na árvore («primeira posição com valor ≥ x»)." },
    { t: 'p', text: "O requisito sobre a operação é ser **associativa** e ter **elemento neutro** (0 para a soma, +∞ para o mínimo): é isso que permite combinar pedaços em qualquer agrupamento. Não precisa de ser comutativa, mas nesse caso a ordem dos pedaços importa: na consulta iterativa é preciso acumular separadamente o lado esquerdo e o direito. E não precisa de inverso, ao contrário da Fenwick." },
    { t: 'p', text: "**Lazy propagation**: para somar `d` a um intervalo inteiro sem tocar em cada folha, cada nó totalmente coberto actualiza o seu resumo e guarda uma **pendência** para os filhos. A pendência só é empurrada para baixo quando uma operação posterior precisa de entrar nesse nó. Cada update por intervalo toca, como uma consulta, em O(log n) nós." },
    { t: 'code', title: 'Soma a um intervalo com lazy propagation (recursiva)', code: `long[] sum = new long[4 * n], lazy = new long[4 * n];

// soma d a todas as posições de [l, r]; chamar com add(1, 0, n - 1, l, r, d)
void add(int node, int lo, int hi, int l, int r, long d) {
    if (r < lo || hi < l) return;                 // fora
    if (l <= lo && hi <= r) {                     // totalmente dentro: aplica e adia
        sum[node] += d * (hi - lo + 1);
        lazy[node] += d;
        return;
    }
    push(node, lo, hi);                           // parcial: resolver pendências antes de descer
    int mid = (lo + hi) >>> 1;
    add(2 * node, lo, mid, l, r, d);
    add(2 * node + 1, mid + 1, hi, l, r, d);
    sum[node] = sum[2 * node] + sum[2 * node + 1];
}

void push(int node, int lo, int hi) {
    if (lazy[node] == 0) return;
    int mid = (lo + hi) >>> 1;
    sum[2 * node] += lazy[node] * (mid - lo + 1);
    lazy[2 * node] += lazy[node];
    sum[2 * node + 1] += lazy[node] * (hi - mid);
    lazy[2 * node + 1] += lazy[node];
    lazy[node] = 0;
}` },
    { t: 'callout', tone: 'trap', title: 'Esquecer o push na consulta', text: "A consulta também tem de chamar `push` antes de descer num nó parcialmente coberto; caso contrário lê filhos desactualizados. E as pendências têm de se **compor**: somar sobre somar é fácil, mas misturar «somar d» com «atribuir v» exige definir a ordem (uma atribuição apaga as somas pendentes)." },
    { t: 'h', text: 'Quando nenhuma das duas é a resposta' },
    { t: 'list', items: [
      "**Dados que não mudam**: prefix sums para somas; **sparse table** para mínimo/máximo em O(1) por consulta (funciona porque `min` é idempotente: dois blocos sobrepostos não estragam o resultado). Ver o módulo de sparse table.",
      "**Janela que desliza** (sempre os últimos `k`): uma deque monotónica dá o máximo em O(1) amortizado, sem árvore nenhuma.",
      "**Poucas consultas**: se há uma consulta por cada mil updates, um array simples e um ciclo O(n) na consulta ganha em simplicidade e provavelmente em tempo.",
      "**Índices enormes e esparsos** (timestamps, ids): comprimir coordenadas, ou segment tree dinâmica que só cria os nós visitados.",
      "**Histórico longo em disco**: é trabalho para uma base de dados de séries temporais com agregados pré-calculados, não para uma estrutura em memória.",
    ] },
    { t: 'callout', tone: 'tip', title: 'Primeira pergunta', text: "Antes de escolher: **os dados mudam entre consultas?** Se não, quase nunca precisas de Fenwick nem de segment tree. Se sim: a operação tem inverso (soma, XOR)? Fenwick. Não tem (mín, máx, gcd) ou há updates por intervalo com operações gerais? Segment tree." },
    { t: 'usecase', title: 'Painel de pedidos por minuto', context: 'O painel de operações do Pede Aqui mostra o total de pedidos por intervalo de tempo escolhido pelo gestor, enquanto novos pedidos chegam.', problem: 'Somar o intervalo é O(n) e o prefix sum é invalidado a cada pedido.', solution: 'Fenwick com 1 440 posições (minutos do dia) por zona: cada pedido faz `add(minuto, 1)` em O(log n); cada consulta é `range(l, r)` em O(log n). Memória: 1 440 `long` por zona.', rejected: ['Contadores em Redis por minuto e soma no cliente: O(n) round-trips ou scripts Lua.', 'Base de dados de séries temporais: apropriada para histórico longo; para o dia corrente em memória é excesso.'] },
    { t: 'interview', level: 'Médio', title: 'Soma de intervalo com atualizações', statement: 'Dado `int[] nums`, implementa `update(i, val)` e `sumRange(l, r)` (inclusivo).', steps: [
      { title: 'Medir as soluções simples', text: "Array simples: update O(1), sumRange O(n). Prefix sums: sumRange O(1), update O(n). Se houver muitos de ambos, ambas falham." },
      { title: 'Estrutura intermédia', text: "Preciso de equilibrar: O(log n) nos dois. Candidatos: Fenwick (somas) ou segment tree. Como a operação é soma, Fenwick é mais curta." },
      { title: 'Update como delta', text: "A Fenwick guarda somas, por isso `update(i, val)` aplica `add(i, val − nums[i])` e actualiza o array original." },
      { title: 'Intervalo', text: "`sum(l, r) = prefix(r+1) − prefix(l)` em base 1.", ref: 'Fenwick' },
      { title: 'Alternativa', text: "Se o enunciado pedisse mínimo em vez de soma, a Fenwick não serve (não há inverso do mínimo); usa segment tree." },
    ], complexity: 'Construção O(n log n) (ou O(n) com construção linear), operações O(log n).', followups: ['Como suportar «somar d a todo o intervalo»? (segment tree com lazy propagation)', 'E consultas em 2D? (Fenwick 2D)'] },
    { t: 'interview', level: 'Difícil', title: 'Quantos menores à direita de cada elemento', statement: 'Dado `int[] nums`, devolve um array `count` em que `count[i]` é o número de elementos **à direita** de `nums[i]` que são estritamente menores.', steps: [
      { title: 'Força bruta', text: "Para cada `i`, percorrer o resto do array: O(n²). Com n = 10^5 são ~5×10^9 comparações." },
      { title: 'Mudar a pergunta', text: "Percorrendo **da direita para a esquerda**, quando chego a `nums[i]` já vi exactamente os elementos à sua direita. A pergunta passa a ser: «entre os valores já vistos, quantos são menores que `x`?». É uma soma de prefixo numa tabela de frequências que vai recebendo inserções: Fenwick." },
      { title: 'Comprimir coordenadas', text: "Os valores podem ser negativos ou enormes; a Fenwick precisa de índices 1..m. Ordenar os valores distintos e substituir cada valor pelo seu rank (1-based). Só a ordem relativa interessa." },
      { title: 'Código', text: "Usa a `Fenwick` do laboratório: `prefix(rank − 1)` conta os estritamente menores já vistos.", code: `int[] smallerToRight(int[] nums) {
    int[] sorted = Arrays.stream(nums).distinct().sorted().toArray();
    var bit = new Fenwick(sorted.length);
    int[] count = new int[nums.length];
    for (int i = nums.length - 1; i >= 0; i--) {
        int rank = Arrays.binarySearch(sorted, nums[i]) + 1;   // base 1
        count[i] = (int) bit.prefix(rank - 1);                 // estritamente menores
        bit.add(rank, 1);
    }
    return count;
}` },
      { title: 'Alternativa', text: "Merge sort a contar, durante a fusão, quantos elementos da metade direita passam à frente de cada elemento da esquerda. Mesma complexidade, sem compressão, mas mais delicado de escrever. A soma de todos os `count[i]` é o número de **inversões** do array." },
    ], complexity: 'O(n log n) tempo (ordenação + n operações O(log n)), O(n) espaço.', followups: ['E «menores ou iguais»? (`prefix(rank)` em vez de `prefix(rank − 1)`)', 'E se os números chegarem em fluxo e não puderes comprimir antes? (segment tree dinâmica ou árvore equilibrada com tamanhos de subárvore)'] },
    { t: 'quiz', questions: [
      { q: 'Porque a Fenwick não resolve «mínimo de intervalo» directamente?', options: ['É mais lenta', 'A subtracção de prefixos exige operação com inverso; o mínimo não tem', 'Só aceita inteiros', 'Usa demasiada memória'], answer: 1, why: 'range = prefix(r) − prefix(l−1) depende de a operação ser invertível.' },
      { q: 'Quantos nós visita no máximo uma consulta numa segment tree?', options: ['O(n)', 'O(log n), cerca de 4·log₂ n', 'O(1)', 'O(√n)'], answer: 1, why: 'Em cada nível há no máximo dois nós parcialmente sobrepostos.' },
      { q: 'Quantas posições do array interno lê `prefix(i)` numa Fenwick?', options: ['Sempre log₂ n', 'Tantas quantos os bits a 1 em `i`', 'i', 'Sempre 2'], answer: 1, why: 'Cada passo `i -= i & -i` apaga o bit a 1 menos significativo; o ciclo termina quando não resta nenhum. `prefix(8)` lê uma só posição.' },
      { q: 'O que guarda a «pendência» (lazy) de um nó numa segment tree?', options: ['O resultado da última consulta', 'Uma actualização já aplicada ao resumo do nó mas ainda não propagada aos filhos', 'O índice do pai', 'Uma cópia das folhas'], answer: 1, why: 'O nó fica correcto de imediato; os filhos só são corrigidos quando alguma operação precisa de descer por ele. É isso que mantém o update por intervalo em O(log n).' },
    ] },
    { t: 'sources', items: [
      { label: 'CP-Algorithms: Sparse Table', url: 'https://cp-algorithms.com/data_structures/sparse-table.html' },
      { label: 'Fenwick (1994), A new data structure for cumulative frequency tables', url: 'https://onlinelibrary.wiley.com/doi/10.1002/spe.4380240306' },
      { label: 'CP-Algorithms: Segment Tree', url: 'https://cp-algorithms.com/data_structures/segment_tree.html' },
      { label: 'CP-Algorithms: Fenwick Tree', url: 'https://cp-algorithms.com/data_structures/fenwick.html' },
      { label: 'Segment tree (visão geral e variantes)', url: 'https://en.wikipedia.org/wiki/Segment_tree' },
    ] },
  ],
}
