import type { Module } from '../types'
export const m02: Module = {
  id: 'arrays', part: 'Parte 1 · Fundamentos', title: 'Arrays, array dinâmico e ArrayList', icon: '🧱', minutes: 45,
  summary: 'Memória contígua, crescimento geométrico, ArrayList por dentro e prefix sums.',
  blocks: [
    { t: 'p', text: "Um array ocupa memória contígua: o endereço do elemento `i` é `base + i·tamanho`, logo o acesso é O(1) e percorrer em ordem é o padrão de acesso que a cache da CPU mais favorece. O preço: o tamanho é fixo e inserir ou remover no meio obriga a deslocar elementos." },
    { t: 'h', text: 'Array dinâmico: como o add se torna O(1) amortizado' },
    { t: 'p', text: "Quando o array enche, aloca-se um maior e copia-se. Se o novo tamanho crescer por um factor constante (> 1), a soma de todas as cópias é proporcional ao número de inserções. O `ArrayList` do OpenJDK cresce cerca de 1,5×; outras linguagens usam 2×. Crescer por uma constante aditiva (+10) daria O(n²) no total." },
    { t: 'src', ref: 'DynamicArray.add', title: 'add com crescimento geométrico' },
    { t: 'src', ref: 'DynamicArray.removeAt', title: 'removeAt: deslocar e anular a referência' },
    { t: 'viz', title: 'Pesquisa binária num array ordenado', caption: 'O acesso O(1) por índice é o que torna a pesquisa binária possível; numa lista ligada seria O(n) por passo.', variants: [{ label: 'Pesquisa binária', kind: 'binsearch' }] },
    { t: 'callout', tone: 'trap', title: 'Fuga de memória', text: "Se `removeAt` não fizer `data[--size] = null`, o array continua a referenciar o objecto removido e o GC não o liberta. O `ArrayList` do JDK anula a posição pelo mesmo motivo." },
    { t: 'complexity', rows: [
      { op: 'Acesso por índice', avg: 'O(1)', worst: 'O(1)', note: 'endereço calculado' },
      { op: 'Pesquisa linear', avg: 'O(n)', worst: 'O(n)' },
      { op: 'Inserir/remover no fim', avg: 'O(1)', worst: 'O(n)', note: 'pior caso = redimensionamento' },
      { op: 'Inserir/remover no meio', avg: 'O(n)', worst: 'O(n)', note: '`System.arraycopy`, muito rápido por byte, mas linear' },
    ] },
    { t: 'h', text: 'Prefix sums: pré-computar para responder em O(1)' },
    { t: 'code', title: 'Soma de intervalo [l, r) em O(1) depois de O(n) de preparação', code: `final class RangeSum {
    private final long[] prefix; // prefix[i] = soma de a[0..i-1]

    RangeSum(int[] a) {
        prefix = new long[a.length + 1];
        for (int i = 0; i < a.length; i++) prefix[i + 1] = prefix[i] + a[i];
    }
    long sum(int l, int r) { return prefix[r] - prefix[l]; } // [l, r)
}` },
    { t: 'p', text: "Se os valores mudarem entre consultas, o prefix sum deixa de servir (cada update é O(n)); aí usa-se uma árvore de Fenwick ou de segmentos (módulo 13)." },
    { t: 'h', text: 'Difference array: actualizar intervalos em O(1)' },
    { t: 'p', text: "É o inverso do prefix sum. Em vez de somar `v` a cada posição de `[l, r)`, regista-se só a **variação nas fronteiras**: `+v` em `l` e `−v` em `r`. No fim, um prefix sum sobre as variações reconstrói o array. Serve quando há muitas actualizações de intervalo seguidas de uma leitura final (ou poucas leituras)." },
    { t: 'code', title: 'm actualizações de intervalo em O(m + n) em vez de O(m·n)', code: `final class RangeAdd {
    private final int[] diff;                         // diff[i] = a[i] - a[i-1]

    RangeAdd(int n) { diff = new int[n + 1]; }

    void add(int l, int r, int v) {                   // soma v a [l, r)
        diff[l] += v;
        diff[r] -= v;
    }
    int[] build() {
        int[] a = new int[diff.length - 1];
        int run = 0;
        for (int i = 0; i < a.length; i++) { run += diff[i]; a[i] = run; }
        return a;
    }
}` },
    { t: 'p', text: "Em duas dimensões o prefix sum passa a `P[r+1][c+1] = a[r][c] + P[r][c+1] + P[r+1][c] − P[r][c]` e a soma de qualquer rectângulo sai em O(1) por inclusão-exclusão com quatro leituras. É a base de mapas de calor por grelha (pedidos por célula do mapa de Maputo)." },
    { t: 'h', text: 'ArrayList do OpenJDK por dentro' },
    { t: 'list', items: [
      "O estado é um `Object[] elementData` e um `int size`. A **capacidade** é `elementData.length`; `size` é quantas posições estão em uso.",
      "`new ArrayList<>()` não aloca nada: aponta para um array vazio partilhado. O primeiro `add` aloca capacidade **10**.",
      "Ao encher, a nova capacidade é `antiga + (antiga >> 1)`, isto é, 1,5×. A cópia é feita com `Arrays.copyOf`, que acaba em `System.arraycopy` (cópia de memória em bloco, intrínseca na JVM).",
      "**Nunca encolhe** sozinho. Uma lista que chegou a 1 milhão de elementos e voltou a 10 continua a segurar o array grande; `trimToSize()` liberta-o.",
      "Cada alteração estrutural incrementa `modCount`. Os iteradores guardam o valor que viram e lançam `ConcurrentModificationException` se mudar: é o comportamento **fail-fast**. É uma ajuda para detectar bugs, não uma garantia de concorrência.",
      "`subList(a, b)` é uma **vista** sobre a lista original, não uma cópia: `list.subList(a, b).clear()` remove o intervalo com uma única deslocação.",
    ] },
    { t: 'code', title: 'Três armadilhas clássicas com listas', code: `List<Integer> ids = new ArrayList<>(List.of(10, 20, 30, 40));

// 1) Remover dentro de um for-each
for (Integer id : ids)
    if (id == 20) ids.remove(id);        // ConcurrentModificationException na iteração seguinte
// Correcto: ids.removeIf(id -> id == 20);   uma só passagem, O(n)

// 2) remove(int) contra remove(Object)
ids.remove(1);                           // remove o elemento no ÍNDICE 1
ids.remove(Integer.valueOf(10));         // remove o VALOR 10

// 3) Arrays.asList é uma vista de tamanho fixo sobre o array
List<String> fixed = Arrays.asList("a", "b");
fixed.set(0, "z");                       // permitido (escreve no array original)
fixed.add("c");                          // UnsupportedOperationException` },
    { t: 'h', text: 'Porque o factor é 1,5 e não 2: o compromisso' },
    { t: 'p', text: "Com factor de crescimento `f`, a última cópia move no máximo `n` elementos, a anterior `n/f`, a anterior `n/f²`… A soma é limitada por `n · f/(f−1)`: **3n** cópias no total para f = 1,5 e **2n** para f = 2. Em troca, logo a seguir a um redimensionamento fica desperdiçada uma fracção `1 − 1/f` da capacidade: um terço com 1,5, metade com 2. O factor é um botão entre tempo de cópia e memória parada; qualquer valor constante maior que 1 mantém o O(1) amortizado." },
    { t: 'callout', tone: 'tip', title: 'Dimensionar de raiz', text: "Se sabes quantos elementos vêm, usa `new ArrayList<>(n)`: elimina todas as cópias intermédias e o lixo que deixam para o GC. Carregar 1 milhão de linhas numa lista sem capacidade inicial passa por cerca de 30 redimensionamentos." },
    { t: 'h', text: 'Arrays em Java: o que a linguagem faz e não faz' },
    { t: 'list', items: [
      "`int[][]` **não é uma matriz contígua**: é um array de referências para linhas, e cada linha é um objecto separado (podem até ter comprimentos diferentes). Para grelhas densas e grandes, um `int[linhas * colunas]` indexado por `r * colunas + c` tem melhor localidade e menos objectos.",
      "Arrays são **covariantes**: `Object[] a = new String[1]` compila, e `a[0] = 1` rebenta em execução com `ArrayStoreException`. Os genéricos são invariantes precisamente para apanhar este erro na compilação.",
      "Não se pode criar `new T[n]`. Por isso o `ArrayList<E>` guarda um `Object[]` e faz o cast ao devolver.",
      "Arrays não sobrepõem `equals`/`hashCode`/`toString`: usa `Arrays.equals`, `Arrays.hashCode` e `Arrays.toString` (ou as versões `deep` para arrays de arrays).",
      "Todos os acessos verificam limites (`ArrayIndexOutOfBoundsException`). Em ciclos simples o JIT consegue provar que o índice é válido e elimina a verificação.",
    ] },
    { t: 'callout', tone: 'info', title: 'Quando não usar ArrayList', text: "Inserções e remoções frequentes na **frente**: `ArrayDeque`. Pertença (`contains`) repetida: `HashSet`. Dados sempre ordenados com inserções: `TreeMap`/`TreeSet`. Milhões de números: `int[]`/`long[]`, que evitam o boxing. Lista que nunca muda: `List.of(...)` ou `List.copyOf(...)`, imutáveis e mais compactas." },
    { t: 'usecase', title: 'Receita por zona em tempo real', context: 'O painel de operações do Pede Aqui mostra a receita acumulada por intervalo de horas, com 86 400 pontos por dia por zona.', problem: 'Cada pedido do painel somava o intervalo com um ciclo: até 86 400 somas por pedido, com dezenas de gestores em simultâneo.', solution: 'Prefix sums sobre os dados do dia fechado (consulta O(1)) e, para o dia corrente com updates contínuos, uma árvore de Fenwick (módulo 13).', rejected: ['Cache por intervalo: o espaço de intervalos possíveis é quadrático.', 'Agregação em SQL a cada pedido: correcta, mas demasiado lenta para actualização a cada segundo.'] },
    { t: 'interview', level: 'Médio', title: 'Soma de subarray igual a k', statement: 'Dado `int[] nums` (pode ter negativos) e `k`, conta quantos subarrays contíguos somam exactamente `k`.', steps: [
      { title: 'Força bruta', text: "Para cada início `i`, acumular até ao fim: O(n²). Funciona e serve de referência para testar a versão final." },
      { title: 'Janela deslizante não serve', text: "Com negativos, aumentar a janela não aumenta monotonicamente a soma, por isso dois ponteiros falham. Dizer porquê mostra que não decoraste padrões." },
      { title: 'Reformular com prefix sums', text: "Soma(i..j) = prefix[j+1] − prefix[i]. Procuro pares com `prefix[j+1] − prefix[i] = k`, isto é, `prefix[i] = prefix[j+1] − k`. Passa a ser o problema do Two Sum sobre prefixos." },
      { title: 'Contar com um mapa', text: "Percorro uma vez, mantendo `HashMap<soma de prefixo, ocorrências>`. Antes de processar, o mapa tem `{0:1}` (prefixo vazio). Em cada passo somo `map[prefix − k]` à resposta e depois registo o prefixo actual.", code: `static int subarraySum(int[] nums, int k) {
    Map<Long, Integer> seen = new HashMap<>();
    seen.put(0L, 1);                 // prefixo vazio: cobre subarrays que começam em 0
    long prefix = 0;
    int count = 0;
    for (int x : nums) {
        prefix += x;
        count += seen.getOrDefault(prefix - k, 0);
        seen.merge(prefix, 1, Integer::sum);
    }
    return count;
}` },
      { title: 'Verificar com um exemplo', text: "`[1, -1, 0]`, k=0: prefixos 0,1,0,0. Subarrays: [1,-1], [0], [1,-1,0] → 3. O mapa dá 1 + 2 (dois prefixos 0 anteriores no último passo) = 3." },
    ], complexity: 'O(n) tempo, O(n) espaço. Usar `long` no prefixo evita overflow com muitos valores grandes.', followups: ['E se todos os valores fossem positivos? (janela deslizante, O(1) espaço)', 'E se pedissem o comprimento máximo? (guardar o primeiro índice de cada prefixo)'] },
    { t: 'interview', level: 'Médio', title: 'Produto de todos excepto o próprio', statement: 'Dado `int[] a`, devolve um array em que `out[i]` é o produto de todos os elementos excepto `a[i]`. Sem divisão e em O(n).', steps: [
      { title: 'Porque não dividir', text: "Produto total a dividir por `a[i]` falha com zeros (divisão por zero; e com um único zero só essa posição é não nula). O enunciado proíbe a divisão para forçar outra ideia." },
      { title: 'Decompor em prefixo e sufixo', text: "`out[i]` = (produto de tudo à esquerda de i) × (produto de tudo à direita de i). São dois «prefix products», um em cada sentido: a mesma pré-computação dos prefix sums, com outra operação." },
      { title: 'Poupar o array do sufixo', text: "Primeira passagem: `out[i]` recebe o produto do prefixo. Segunda passagem, da direita para a esquerda: uma variável acumula o sufixo e multiplica `out[i]`. Espaço extra O(1), sem contar com a saída.", code: `static int[] productExceptSelf(int[] a) {
    int n = a.length;
    int[] out = new int[n];
    out[0] = 1;
    for (int i = 1; i < n; i++) out[i] = out[i - 1] * a[i - 1];   // produto de a[0..i-1]
    int suffix = 1;
    for (int i = n - 1; i >= 0; i--) {
        out[i] *= suffix;                                          // × produto de a[i+1..n-1]
        suffix *= a[i];
    }
    return out;
}` },
      { title: 'Verificar', text: "`[1,2,3,4]`: prefixos `[1,1,2,6]`; a passagem de trás multiplica por 1, 4, 12, 24 e dá `[24,12,8,6]`. Com um zero em `a[k]`, todas as posições ficam 0 excepto `k`; com dois zeros, tudo 0. Não é preciso tratar nenhum caso à parte." },
    ], complexity: 'O(n) tempo, O(1) espaço extra além do array de saída.', followups: ['E se os produtos puderem transbordar `int`? (usar `long` ou aritmética modular, conforme o enunciado)', 'Que outras operações admitem a mesma decomposição prefixo/sufixo? (qualquer operação associativa: soma, mínimo, máximo, XOR, mdc)'] },
    { t: 'quiz', questions: [
      { q: 'Por que crescer o array por um factor (×1,5) e não por +10 garante O(1) amortizado?', options: ['Porque aloca menos memória', 'Porque a soma das cópias passa a ser linear no nº de inserções', 'Porque evita o GC', 'Porque o JIT optimiza'], answer: 1, why: 'Com factor constante as cópias formam uma série geométrica; com +10 formam uma série aritmética, O(n²) no total.' },
      { q: 'Qual a principal razão para `int[]` ser mais rápido que `List<Integer>` num ciclo?', options: ['Menos linhas de código', 'Localidade de cache: valores contíguos, sem objectos nem indirecção', 'O compilador não verifica limites', 'Não há GC'], answer: 1, why: 'Cada Integer é um objecto separado; percorrer a lista segue referências, com mais cache misses.' },
      { q: 'O que acontece ao chamar `list.remove(x)` dentro de um `for (var x : list)` sobre um `ArrayList`?', options: ['Funciona sempre', 'Em regra lança `ConcurrentModificationException`, porque o iterador detecta a alteração pelo `modCount`', 'Remove todos os elementos', 'Não compila'], answer: 1, why: 'O iterador é fail-fast. Usa `removeIf`, ou `Iterator.remove()` no elemento corrente.' },
      { q: 'Tens de somar `v` a muitos intervalos `[l, r)` e ler o array só no fim. Que técnica dá O(1) por actualização?', options: ['Prefix sums', 'Difference array: `+v` em `l`, `−v` em `r`, e um prefix sum no fim', 'Ordenar os intervalos', 'Pesquisa binária'], answer: 1, why: 'Regista-se só a variação nas fronteiras; a reconstrução final é uma única passagem O(n).' },
    ] },
    { t: 'sources', items: [
      { label: 'Java SE 25: Arrays', url: 'https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/Arrays.html' },
      { label: 'Java Language Specification, Cap. 10: Arrays', url: 'https://docs.oracle.com/javase/specs/jls/se25/html/jls-10.html' },
      { label: 'Java SE 25: ArrayList', url: 'https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/ArrayList.html' },
      { label: 'OpenJDK: ArrayList.java (source)', url: 'https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/util/ArrayList.java' },
      { label: 'Sedgewick & Wayne, 1.3 Bags, Queues, and Stacks', url: 'https://algs4.cs.princeton.edu/13stacks/' },
    ] },
  ],
}
