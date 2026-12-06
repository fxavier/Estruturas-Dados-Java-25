import type { Module } from '../types'
export const m26: Module = {
  id: 'gananciosos', part: 'Parte 6 · Paradigmas e entrevista', title: 'Algoritmos gananciosos', icon: '🎯', minutes: 50,
  summary: 'Escolha local que dá óptimo global: intervalos, Huffman e alcance; quando funciona e como prová-lo.',
  blocks: [
    { t: 'p', text: "Um algoritmo **ganancioso** faz em cada passo a escolha localmente melhor e nunca volta atrás. Só é correcto quando o problema tem a **propriedade da escolha gananciosa** (existe uma solução óptima que contém essa escolha) e **subestrutura óptima**. Caso contrário, é DP." },
    { t: 'callout', tone: 'trap', title: 'Ganancioso não é «parece óbvio»', text: "Troco com moedas {1,3,4} e montante 6: o ganancioso dá 4+1+1 (3 moedas), o óptimo é 3+3. Em entrevista, procura um contra-exemplo antes de afirmar que um ganancioso serve; se não encontras, esboça o argumento de troca (*exchange argument*)." },
    { t: 'h', text: 'Intervalos sem sobreposição' },
    { t: 'p', text: "Ordenar por **fim** e escolher sempre o intervalo que termina mais cedo deixa o máximo de espaço para os seguintes. Ordenar pelo início, ou pela duração, tem contra-exemplos." },
    { t: 'src', ref: 'Greedy.intervals', title: 'Máximo de intervalos compatíveis' },
    { t: 'h', text: 'Huffman: compressão óptima sem prefixos' },
    { t: 'p', text: "Juntar sempre os dois símbolos menos frequentes numa árvore binária dá o código de prefixo de comprimento médio mínimo. Cada fusão acrescenta um bit a todos os símbolos abaixo, e por isso o custo total é a soma dos pesos das fusões." },
    { t: 'src', ref: 'Greedy.huffman', title: 'Custo de Huffman com min-heap' },
    { t: 'h', text: 'Jump Game: alcance máximo' },
    { t: 'src', ref: 'Greedy.jump', title: 'Consigo chegar ao fim?' },
    { t: 'complexity', rows: [
      { op: 'Intervalos', avg: 'O(n log n)', worst: 'O(n log n)', note: 'domina a ordenação' },
      { op: 'Huffman', avg: 'O(n log n)', worst: 'O(n log n)', note: 'n inserções e extracções no heap' },
      { op: 'Jump Game', avg: 'O(n)', worst: 'O(n)', note: 'uma passagem' },
    ] },
    { t: 'h', text: 'Como se prova um ganancioso' },
    { t: 'p', text: "«Parece funcionar nos exemplos» não é prova. Há dois moldes que cobrem quase todos os casos de entrevista, e saber nomeá-los vale tanto como o código." },
    { t: 'list', items: [
      "**Argumento de troca** (*exchange argument*): pega numa solução óptima qualquer que difere da gananciosa; mostra que podes trocar a primeira escolha diferente pela escolha gananciosa **sem piorar** o resultado. Repetindo, transformas a óptima na gananciosa. É a prova dos intervalos (trocar o primeiro intervalo pelo que acaba mais cedo) e de Huffman (os dois símbolos menos frequentes podem ser irmãos no nível mais fundo).",
      "**O ganancioso fica à frente** (*stays ahead*): mostra por indução que, depois de cada passo, a solução gananciosa está pelo menos tão bem como qualquer outra segundo uma medida. No Jump Game: depois de processar `i`, `reach` é o maior índice alcançável por **qualquer** sequência de saltos; nenhuma estratégia chega mais longe.",
      "**Corte / estrutura**: em Prim e Kruskal, a propriedade do corte (módulo de grafos avançados). Em Dijkstra, a prova exige pesos ≥ 0: é exactamente aí que o ganancioso deixa de ser válido com pesos negativos.",
    ] },
    { t: 'callout', tone: 'tip', title: 'Procedimento em entrevista', text: "1) Propõe o critério. 2) Tenta parti-lo com 3 ou 4 elementos (empates, um elemento enorme, um elemento que bloqueia dois). 3) Se resistir, diz em uma frase qual é a troca que não piora. 4) Se partir, diz «não tem escolha gananciosa» e passa a DP: o entrevistador vê o raciocínio, não só o resultado." },
    { t: 'h', text: 'A mesma mochila, dois problemas' },
    { t: 'p', text: "Na mochila **fraccionária** (podes levar parte de um item) o ganancioso por valor/peso é óptimo: qualquer solução que deixe de fora parte do item de melhor rácio melhora ao trocar. Na mochila **0/1** (módulo de DP) o mesmo critério falha: capacidade 50, itens (valor 60, peso 10), (100, 20), (120, 30). O rácio escolhe os dois primeiros (160); o óptimo são os dois últimos (220). A diferença é só a indivisibilidade, e basta para mudar de paradigma." },
    { t: 'code', title: 'Mochila fraccionária: ordenar por rácio sem dividir', code: `double fractional(int[][] items, int cap) {             // cada item: {valor, peso}
    int[][] s = items.clone();
    // valor/peso decrescente; multiplicação cruzada evita erros de vírgula flutuante
    Arrays.sort(s, (a, b) -> Long.compare((long) b[0] * a[1], (long) a[0] * b[1]));
    double total = 0;
    for (int[] it : s) {
        if (cap == 0) break;
        int take = Math.min(cap, it[1]);
        total += (double) it[0] * take / it[1];
        cap -= take;
    }
    return total;
}` },
    { t: 'h', text: 'Huffman por dentro' },
    { t: 'list', items: [
      "**Código de prefixo**: nenhum código é prefixo de outro, por isso a descodificação não precisa de separadores. Corresponde a símbolos só nas **folhas** de uma árvore binária.",
      "**Limite teórico**: o comprimento médio L do código de Huffman satisfaz `H ≤ L < H + 1`, com H a entropia da fonte em bits por símbolo. O «+1» pesa quando um símbolo domina (probabilidade perto de 1): aí a codificação aritmética ou ANS comprime melhor.",
      "**O custo do código do laboratório**: `huffmanCost` não constrói a árvore; soma os pesos das fusões. Essa soma é igual a Σ frequência × profundidade, isto é, o número total de bits da mensagem codificada.",
      "**Empates**: a ordem de desempate muda a forma da árvore, mas não o custo total. Formatos reais usam códigos **canónicos**: transmitem só o comprimento de cada código e reconstroem os códigos por regra fixa.",
      "**DEFLATE**: limita o comprimento dos códigos a 15 bits, o que obriga a uma variante com comprimento limitado em vez do Huffman puro.",
    ] },
    { t: 'h', text: 'Sinais de que o ganancioso não serve' },
    { t: 'list', items: [
      "A escolha de agora **restringe** as escolhas futuras de forma que depende do que vem depois (mochila 0/1, troco com moedas arbitrárias).",
      "Há **dois recursos** a equilibrar ao mesmo tempo (peso e volume, tempo e custo).",
      "O objectivo tem **pesos** onde antes contava unidades: máximo de intervalos é ganancioso; máximo de **valor** de intervalos é DP com busca binária.",
      "Encontras um contra-exemplo pequeno. Um só chega.",
    ] },
    { t: 'callout', tone: 'info', title: 'Troco: quando o ganancioso é legítimo', text: "Para sistemas de moedas **canónicos**, como 1, 2, 5, 10 (as moedas de metical ou de euro), «maior moeda primeiro» dá o mínimo de moedas. Para valores arbitrários não há garantia: {1, 3, 4} falha. Se o conjunto de moedas é dado em tempo de execução, usa a DP de `coinChange`." },
    { t: 'complexity', title: 'Problemas vizinhos: ganancioso ou DP?', rows: [
      { op: 'Máximo de intervalos compatíveis', avg: 'O(n log n)', worst: 'O(n log n)', note: 'ganancioso por fim' },
      { op: 'Intervalos com valor', avg: 'O(n log n)', worst: 'O(n log n)', note: 'DP + busca binária' },
      { op: 'Mínimo de salas', avg: 'O(n log n)', worst: 'O(n log n)', note: 'ganancioso por início + min-heap' },
      { op: 'Mochila fraccionária', avg: 'O(n log n)', worst: 'O(n log n)', note: 'ganancioso por rácio' },
      { op: 'Mochila 0/1', avg: 'O(n·W)', worst: 'O(n·W)', note: 'DP pseudo-polinomial' },
      { op: 'Troco, moedas arbitrárias', avg: 'O(n·V)', worst: 'O(n·V)', note: 'DP; ganancioso só em sistemas canónicos' },
    ] },
    { t: 'callout', tone: 'real', title: 'Mundo real', text: "DEFLATE (gzip, PNG, ZIP) usa Huffman; escalonamento de salas e tarefas é o problema dos intervalos; Dijkstra, Prim e Kruskal são gananciosos; compressão de JPEG e MP3 usa Huffman nas últimas etapas." },
    { t: 'usecase', title: 'Atribuição de janelas de recolha no cais', context: "No Atlas Cargo, vários contentores pedem a mesma doca em intervalos [início, fim).", problem: "Maximizar o número de contentores servidos por doca.", solution: "Ordenar pedidos pela hora de fim e aceitar o primeiro compatível. É óptimo para o critério «número de pedidos». Se cada pedido tiver valor, o critério muda e passa a ser DP (weighted interval scheduling).", rejected: ["Ordenar por início: um pedido longo no início bloqueia vários curtos.", "Ordenar por duração: um curto no meio pode bloquear dois que caberiam à volta."] },
    { t: 'interview', level: 'Médio', title: 'Reuniões sem sobreposição', statement: "Dado um conjunto de intervalos, qual o menor número a remover para que não haja sobreposição?", steps: [
      { title: 'Reformular', text: "Remover o mínimo equivale a manter o máximo de intervalos compatíveis; resposta = `n − máximo`." },
      { title: 'Testar critérios', text: "Início mais cedo: falha com [1,10],[2,3],[4,5]. Mais curto: falha com [1,5],[4,7],[6,10]. **Fim mais cedo**: nunca falha." },
      { title: 'Argumento de troca', text: "Numa solução óptima, trocar o primeiro intervalo pelo de menor fim não cria conflitos (acaba antes) nem reduz a contagem." },
      { title: 'Código', text: "Ordenar por fim; `x[0] >= end` aceita intervalos que apenas se tocam.", ref: 'Greedy.intervals' },
    ], complexity: 'O(n log n) tempo, O(n) espaço da cópia ordenada.', followups: ['Mínimo de salas necessárias? (eventos ordenados ou min-heap de fins)', 'Com pesos? (DP + busca binária)'] },
    { t: 'interview', level: 'Médio', title: 'Jump Game', statement: "`a[i]` é o salto máximo a partir de `i`. Consegues chegar ao último índice?", steps: [
      { title: 'DP O(n²)', text: "`ok[i]` se algum `j < i` com `ok[j]` e `j + a[j] >= i`. Funciona mas desperdiça." },
      { title: 'Ganancioso', text: "Basta manter o **alcance máximo** até aqui. Se `i > alcance`, existe um buraco e a resposta é não." },
      { title: 'Código', text: "Uma passagem, O(1) de espaço.", ref: 'Greedy.jump' },
    ], complexity: 'O(n) tempo, O(1) espaço.', followups: ['Menor número de saltos? (BFS implícita por «níveis» de alcance)', 'E se for possível saltar para trás?'] },
    { t: 'interview', level: 'Médio', title: 'Mínimo de salas de reunião', statement: "Dados intervalos `[início, fim)`, qual o menor número de salas para que nenhuma reunião se sobreponha a outra na mesma sala?", steps: [
      { title: 'É outro problema', text: "Aqui não se rejeita ninguém: todos os intervalos são servidos e minimiza-se o número de recursos. O critério «fim mais cedo» do problema anterior não se aplica directamente." },
      { title: 'Limite inferior', text: "Se em algum instante há `d` reuniões em simultâneo, são precisas pelo menos `d` salas. A pergunta é se `d` chega sempre." },
      { title: 'Ganancioso', text: "Processar por **início** crescente. Para cada reunião, reutilizar a sala que fica livre mais cedo, se já estiver livre; senão, abrir uma sala nova. Um min-heap com os fins das salas ocupadas dá essa sala em O(log n)." },
      { title: 'Porque é óptimo', text: "Só se abre uma sala nova quando **todas** as abertas estão ocupadas no instante do início: nesse instante há mesmo tantas reuniões simultâneas quantas as salas, e o limite inferior é atingido." },
      { title: 'Código', text: "O tamanho final do heap é a resposta. `<=` porque um intervalo que acaba em `t` liberta a sala para outro que começa em `t`.", code: `int minRooms(int[][] iv) {
    int[][] s = iv.clone();
    Arrays.sort(s, Comparator.comparingInt(x -> x[0]));          // por início
    PriorityQueue<Integer> ends = new PriorityQueue<>();         // fins das salas ocupadas
    for (int[] x : s) {
        if (!ends.isEmpty() && ends.peek() <= x[0]) ends.poll(); // a sala que acaba mais cedo já está livre
        ends.add(x[1]);
    }
    return ends.size();
}` },
    ], complexity: 'O(n log n) tempo, O(n) espaço.', followups: ['Sem heap? (ordenar inícios e fins em separado e varrer com dois ponteiros)', 'Dizer que sala fica cada reunião? (guardar o id da sala no heap)'] },
    { t: 'quiz', questions: [
      { q: "Qual critério resolve o máximo de intervalos compatíveis?", options: ["Início mais cedo", "Menor duração", "Fim mais cedo", "Maior duração"], answer: 2, why: "Terminar cedo deixa o máximo de espaço restante; os outros têm contra-exemplos." },
      { q: "Porque o troco com {1,3,4} não é ganancioso?", options: ["Falta a moeda 2", "A escolha local (4) não conduz ao óptimo global (3+3)", "É NP-completo", "Precisa de recursão"], answer: 1, why: "Não tem a propriedade da escolha gananciosa para estes valores; DP resolve." },
      { q: "Porque o rácio valor/peso é óptimo na mochila fraccionária mas não na 0/1?", options: ["Na 0/1 os pesos são maiores", "Na fraccionária pode-se encher a capacidade exactamente com o melhor rácio; na 0/1 a indivisibilidade pode deixar capacidade por usar", "A 0/1 não tem subestrutura óptima", "É igual nas duas"], answer: 1, why: "Com itens indivisíveis, a escolha de melhor rácio pode bloquear uma combinação que aproveita melhor a capacidade." },
      { q: "O que é um argumento de troca?", options: ["Trocar o algoritmo por DP", "Mostrar que uma solução óptima pode ser transformada na gananciosa, troca a troca, sem piorar", "Trocar dois elementos durante a ordenação", "Testar com entradas aleatórias"], answer: 1, why: "Se cada troca em direcção à escolha gananciosa não piora, a solução gananciosa é tão boa como a óptima." },
    ] },
    { t: 'sources', items: [
      { label: 'Sedgewick & Wayne, 5.5 Data Compression (Huffman)', url: 'https://algs4.cs.princeton.edu/55compression/' },
      { label: 'Huffman (1952), A Method for the Construction of Minimum-Redundancy Codes', url: 'https://ieeexplore.ieee.org/document/4051119' },
      { label: 'CLRS, Cap. 15 Greedy Algorithms', url: 'https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/' },
      { label: 'Kleinberg & Tardos, Algorithm Design, Cap. 4', url: 'https://www.pearson.com/en-us/subject-catalog/p/algorithm-design/P200000003259' },
      { label: 'RFC 1951, DEFLATE', url: 'https://www.rfc-editor.org/rfc/rfc1951' },
    ] },
  ],
}
