import type { Module } from '../types'
export const m04: Module = {
  id: 'pilhas-filas', part: 'Parte 1 · Fundamentos', title: 'Pilhas, filas, deques e pilha monótona', icon: '📚', minutes: 50,
  summary: 'LIFO e FIFO com ArrayDeque, fila circular, pilha monótona e parênteses.',
  blocks: [
    { t: 'p', text: "Pilha (LIFO): `push`/`pop`/`peek`. Fila (FIFO): `offer`/`poll`/`peek`. Deque: ambas as pontas. Em Java o contrato é `Deque<E>` e a implementação por omissão é `ArrayDeque` (array circular, sem nulls, sem sincronização). Não uses `java.util.Stack`: estende `Vector`, é sincronizada e expõe métodos de lista que quebram o contrato de pilha." },
    { t: 'src', ref: 'RingBuffer.offer', title: 'Fila circular de capacidade fixa' },
    { t: 'callout', tone: 'real', title: 'Mundo real', text: "Filas circulares de capacidade fixa estão em buffers de rede, no LMAX Disruptor (ring buffer de baixa latência) e em buffers de log. A capacidade fixa dá contrapressão natural: quando enche, o produtor tem de esperar ou descartar." },
    { t: 'h', text: 'Pilha e correspondência de parênteses' },
    { t: 'src', ref: 'Stacks.isValid', title: 'Parênteses válidos com pilha de fechos esperados' },
    { t: 'h', text: 'Pilha monótona: o padrão de "próximo maior"' },
    { t: 'p', text: "Mantém-se uma pilha de índices cujos valores são monótonos. Quando um elemento novo viola a monotonia, resolve-se tudo o que está no topo. Cada índice entra e sai uma vez: O(n) total, apesar do `while` dentro do `for`." },
    { t: 'src', ref: 'Stacks.nextGreater', title: 'Próximo elemento maior' },
    { t: 'src', ref: 'Stacks.MinStack', title: 'Pilha com mínimo em O(1)' },
    { t: 'src', ref: 'Stacks.largestRectangle', title: 'Maior rectângulo num histograma' },
    { t: 'callout', tone: 'info', title: 'Porque a pilha monótona é O(n): argumento amortizado', text: "Não contes iterações do `while` por cada `i`; conta **operações por elemento**. Cada índice é empilhado exactamente uma vez e só pode ser desempilhado uma vez. No total há no máximo `n` push e `n` pop, logo 2n operações, independentemente de como se distribuem pelas iterações do `for`. É o método agregado do módulo de complexidade." },
    { t: 'h', text: 'ArrayDeque por dentro' },
    { t: 'list', items: [
      "Um `Object[] elements` e dois índices, `head` e `tail`, que avançam e recuam **de forma circular**: ao passar do fim do array voltam ao início. Inserir ou remover em qualquer das pontas é mexer num índice e numa posição.",
      "Quando enche, aloca um array maior e copia os elementos já «desenrolados». O crescimento é o dobro enquanto o array é pequeno e 50% depois; nunca encolhe.",
      "**Não aceita `null`**: `poll` e `peek` devolvem `null` para dizer «vazio», pelo que um elemento nulo seria ambíguo. `offer(null)` lança `NullPointerException`.",
      "Não é thread-safe e não tem acesso por índice. Para concorrência usa uma `BlockingQueue` ou `ConcurrentLinkedDeque`.",
      "Como pilha: `push` = `addFirst`, `pop` = `removeFirst`, `peek` = `peekFirst`. Como fila: `offer` = `offerLast`, `poll` = `pollFirst`.",
    ] },
    { t: 'complexity', title: 'Deque: duas famílias de métodos para a mesma operação', rows: [
      { op: 'Inserir: `addFirst/addLast` · `offerFirst/offerLast`', avg: 'O(1)', worst: 'O(n)', note: 'pior caso = redimensionar; em filas limitadas, `add` lança excepção e `offer` devolve `false`' },
      { op: 'Remover: `removeFirst/removeLast` · `pollFirst/pollLast`', avg: 'O(1)', worst: 'O(1)', note: 'vazia: `remove` lança `NoSuchElementException`, `poll` devolve `null`' },
      { op: 'Espreitar: `getFirst/getLast` · `peekFirst/peekLast`', avg: 'O(1)', worst: 'O(1)', note: 'vazia: `get` lança excepção, `peek` devolve `null`' },
      { op: '`contains` / `remove(Object)`', avg: 'O(n)', worst: 'O(n)', note: 'procura linear; se precisas disto, a estrutura é outra' },
    ] },
    { t: 'callout', tone: 'trap', title: 'Migrar de Stack para ArrayDeque muda a ordem de iteração', text: "Um `Stack` (que é um `Vector`) itera do **fundo para o topo**. Um `ArrayDeque` usado como pilha itera do **topo para o fundo**, porque `push` insere à cabeça. Código que faz `for (var x : stack)` ou `stack.stream()` muda de comportamento na migração. `pop` e `peek` comportam-se da mesma forma nas duas." },
    { t: 'h', text: 'Fila com duas pilhas: O(1) amortizado' },
    { t: 'p', text: "Uma pilha de entrada e uma de saída. `offer` empilha na entrada. `poll` retira da saída; só quando a saída está vazia é que se despeja a entrada toda para lá, o que inverte a ordem e põe o elemento mais antigo no topo. Cada elemento é empilhado duas vezes e desempilhado duas vezes na sua vida: O(1) amortizado por operação, embora um `poll` isolado possa custar O(n)." },
    { t: 'code', title: 'Fila FIFO construída com duas pilhas LIFO', code: `final class TwoStackQueue<T> {
    private final Deque<T> in = new ArrayDeque<>(), out = new ArrayDeque<>();

    void offer(T x) { in.push(x); }

    T poll() {
        if (out.isEmpty())
            while (!in.isEmpty()) out.push(in.pop());   // inverte: o mais antigo fica no topo
        return out.poll();                              // null se a fila estiver vazia
    }
}` },
    { t: 'p', text: "Não é só um exercício: é a forma habitual de implementar filas em estruturas imutáveis (linguagens funcionais), e a mesma ideia com duas pilhas que guardam o mínimo dá uma **fila com mínimo em O(1) amortizado**, alternativa ao deque monótono." },
    { t: 'h', text: 'Deque monótono: máximo de uma janela deslizante' },
    { t: 'p', text: "A pilha monótona responde a «próximo maior». Quando os elementos também **saem pelo outro lado** (uma janela de tamanho `k` que desliza), precisa-se das duas pontas: um deque de índices com valores decrescentes. Entra-se pela cauda, removendo antes todos os menores (nunca mais serão máximo, porque o novo é maior e sai mais tarde); sai-se pela cabeça quando o índice deixa a janela. A cabeça é sempre o máximo actual. Custo total O(n) pelo mesmo argumento amortizado. A implementação testada e o exercício completo estão no módulo de sparse table e deque monótono." },
    { t: 'h', text: 'Filas em produção: limites e contrapressão' },
    { t: 'list', items: [
      "**Fila sem limite é uma fuga de memória à espera de acontecer**: se os produtores forem mais rápidos que os consumidores, a fila cresce até `OutOfMemoryError`. Uma fila limitada transforma o problema em contrapressão visível.",
      "`ArrayBlockingQueue`: limitada, array circular, um único lock. `LinkedBlockingQueue`: limitada opcionalmente; **sem argumento a capacidade é `Integer.MAX_VALUE`**, na prática ilimitada.",
      "`Executors.newFixedThreadPool(n)` usa uma `LinkedBlockingQueue` sem limite: sob carga sustentada as tarefas acumulam-se em memória. Em serviços, constrói o `ThreadPoolExecutor` com fila limitada e escolhe a política de rejeição (`AbortPolicy` por omissão, `CallerRunsPolicy` para abrandar quem submete).",
      "Quando a fila enche só há três respostas: **bloquear** o produtor (`put`), **rejeitar** (`offer` devolve `false`) ou **descartar** (o mais antigo ou o mais novo). A escolha é de negócio: um pedido de pagamento não se descarta; uma actualização de posição do estafeta, sim.",
    ] },
    { t: 'callout', tone: 'tip', title: 'Recursão é uma pilha que não vês', text: "Cada chamada recursiva ocupa um frame na pilha da thread, cujo tamanho é fixo (ajustável com `-Xss`). Qualquer algoritmo recursivo pode ser reescrito com uma `ArrayDeque` explícita, que vive no heap e só é limitada pela memória: é a saída quando a profundidade depende dos dados (DFS num grafo grande, árvore degenerada)." },
    { t: 'usecase', title: 'Janela de entregas e picos de procura', context: 'Para cada hora do dia, o Pede Aqui quer saber quantas horas faltam até à próxima hora com mais pedidos (para sugerir reforço de estafetas).', problem: 'Para 24 h por zona e centenas de zonas a abordagem O(n²) é aceitável, mas a mesma pergunta sobre séries por minuto (1 440 pontos × milhares de zonas) torna-se cara.', solution: 'Pilha monótona sobre cada série: uma passagem O(n) por zona, em paralelo por zona.', rejected: ['Segment tree com pesquisa por descida: O(log n) por pergunta, mas mais complexa; só compensa com updates frequentes.'] },
    { t: 'interview', level: 'Difícil', title: 'Maior rectângulo num histograma', statement: 'Dado `int[] heights` (larguras 1), devolve a área do maior rectângulo contíguo.', steps: [
      { title: 'Força bruta', text: "Para cada par (i, j), altura = mínimo do intervalo: O(n³); mantendo o mínimo em corrida, O(n²). Para n = 10^5, inviável." },
      { title: 'Reformular por barra', text: "O melhor rectângulo tem a altura de alguma barra `h[k]`, que é o mínimo. Estende-se até à primeira barra mais baixa à esquerda e à direita. Preciso destes dois limites para cada k." },
      { title: 'Quem dá os limites? Pilha monótona', text: "Mantém índices com alturas crescentes. Quando chega uma barra mais baixa que o topo, o topo fica sem poder crescer para a direita: o seu limite direito é `i`, e o esquerdo é o novo topo (a barra mais baixa anterior na pilha). Calculamos a área e continuamos." },
      { title: 'Sentinela e código', text: "Um `i == n` com altura 0 força o esvaziamento da pilha sem código duplicado.", ref: 'Stacks.largestRectangle' },
      { title: 'Verificar', text: "`[2,1,5,6,2,3]`: a pilha cresce em 1,5,6; chega 2 (<6): área de 6 = 6; depois 5 com largura 2 = 10; é o máximo. Resultado 10, confirmado em teste." },
    ], complexity: 'O(n) tempo (cada índice é empilhado e desempilhado uma vez), O(n) espaço.', followups: ['Como estenderias para a maior submatriz de 1s? (histograma por linha)', 'E se as barras tivessem larguras diferentes? (guardar a largura acumulada)'] },
    { t: 'interview', level: 'Fácil', title: 'Parênteses válidos', statement: 'Dada uma string com `()[]{}`, diz se está bem formada.', steps: [
      { title: 'Observação', text: "O último aberto tem de ser o primeiro a fechar: é LIFO, logo pilha." },
      { title: 'Truque de implementação', text: "Em vez de guardar o abre e mapear, empilha logo o fecho esperado. Ao ver um fecho, ele tem de coincidir com o topo." },
      { title: 'Casos de falha', text: "Fecho com pilha vazia; fecho que não coincide; sobram abertos no fim (`\"((\"`)." },
      { title: 'Código', text: 'Uma passagem, `ArrayDeque<Character>`.', ref: 'Stacks.isValid' },
    ], complexity: 'O(n) tempo, O(n) espaço no pior caso.', followups: ['E se houvesse outros caracteres pelo meio? (ignorar)', 'Como devolvias a posição do primeiro erro?'] },
    { t: 'interview', level: 'Médio', title: 'Avaliar expressão em notação polaca inversa', statement: 'Dado `String[] tokens` em notação pós-fixa (ex.: `["2","1","+","3","*"]` = (2+1)×3 = 9), com inteiros e os operadores `+ - * /` (divisão inteira truncada), devolve o valor.', steps: [
      { title: 'Porque pilha', text: "Em pós-fixa, um operador aplica-se aos **dois últimos** valores ainda não consumidos. «Os últimos a chegar são os primeiros a sair»: LIFO." },
      { title: 'Algoritmo', text: "Percorre os tokens. Número: empilha. Operador: desempilha dois operandos, aplica, empilha o resultado. No fim a pilha tem exactamente um valor." },
      { title: 'A armadilha da ordem', text: "O primeiro `pop` devolve o operando da **direita**. Para `+` e `*` não importa; para `-` e `/` troca o resultado. Guarda-os em variáveis com nome antes de operar.", code: `static int evalRpn(String[] tokens) {
    Deque<Integer> st = new ArrayDeque<>();
    for (String t : tokens) {
        switch (t) {
            case "+" -> st.push(st.pop() + st.pop());
            case "*" -> st.push(st.pop() * st.pop());
            case "-" -> { int b = st.pop(), a = st.pop(); st.push(a - b); }
            case "/" -> { int b = st.pop(), a = st.pop(); st.push(a / b); }
            default  -> st.push(Integer.parseInt(t));
        }
    }
    return st.pop();
}` },
      { title: 'Validação a mencionar', text: "Expressão mal formada: `pop` numa pilha vazia lança `NoSuchElementException`; sobrarem valores no fim também é erro. Divisão por zero lança `ArithmeticException`. Num avaliador real valida-se e devolve-se um erro com a posição do token." },
    ], complexity: 'O(n) tempo, O(n) espaço no pior caso (todos os números antes dos operadores).', followups: ['Como converter infixa em pós-fixa? (shunting-yard de Dijkstra: uma pilha de operadores com precedências)', 'E uma calculadora infixa com parênteses, directamente? (duas pilhas, ou descida recursiva)'] },
    { t: 'quiz', questions: [
      { q: 'Qual o custo total da pilha monótona num array de n elementos?', options: ['O(n²)', 'O(n log n)', 'O(n)', 'O(log n)'], answer: 2, why: 'Cada índice é empilhado uma vez e desempilhado no máximo uma vez, mesmo com `while` dentro de `for`.' },
      { q: 'Porque evitar `java.util.Stack`?', options: ['É mais lenta que um array', 'É legado (herda de Vector, sincronizada) e expõe operações de lista', 'Não suporta genéricos', 'Não tem `peek`'], answer: 1, why: 'A documentação recomenda `Deque` (ex.: `ArrayDeque`) para operações LIFO.' },
      { q: 'Numa fila implementada com duas pilhas, qual o custo de `poll`?', options: ['O(n) sempre', 'O(1) amortizado: cada elemento é transferido entre pilhas no máximo uma vez', 'O(log n)', 'O(1) no pior caso'], answer: 1, why: 'Um `poll` isolado pode despejar a pilha de entrada inteira, mas esse trabalho é pago uma vez por elemento.' },
      { q: 'Porque `ArrayDeque` não aceita elementos `null`?', options: ['Por limitação dos genéricos', 'Porque `poll` e `peek` usam `null` para indicar que a fila está vazia', 'Para poupar memória', 'Porque é sincronizada'], answer: 1, why: 'Um elemento nulo seria indistinguível de «vazio» no valor de retorno. Por isso `offer(null)` lança `NullPointerException`.' },
    ] },
    { t: 'sources', items: [
      { label: 'OpenJDK: ArrayDeque.java (source)', url: 'https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/util/ArrayDeque.java' },
      { label: 'Java SE 25: ThreadPoolExecutor (filas e políticas de rejeição)', url: 'https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/ThreadPoolExecutor.html' },
      { label: 'Java SE 25: Deque', url: 'https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/Deque.html' },
      { label: 'Java SE 25: ArrayDeque', url: 'https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/ArrayDeque.html' },
      { label: 'LMAX Disruptor', url: 'https://lmax-exchange.github.io/disruptor/' },
    ] },
  ],
}
