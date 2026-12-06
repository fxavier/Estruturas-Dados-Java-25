import type { Module } from '../types'
export const m30: Module = {
  id: 'heavy-hitters', part: 'Parte 5 · Estruturas avançadas', title: 'Count-Min Sketch e Misra-Gries (heavy hitters)', icon: '📊', minutes: 50,
  summary: 'Frequências aproximadas em memória constante e os elementos mais frequentes de um fluxo.',
  blocks: [
    { t: 'p', text: "Num fluxo de milhões de eventos por segundo, um `HashMap<String, Long>` com todas as chaves distintas não cabe em memória. Os *sketches* trocam exactidão por **memória fixa** com erro limitado e conhecido." },
    { t: 'h', text: 'Count-Min Sketch' },
    { t: 'p', text: "Uma matriz `d × w` de contadores e `d` hashes independentes. `add(x)` incrementa uma célula por linha; `estimate(x)` devolve o **mínimo** das `d` células. Colisões só podem **aumentar** contadores, logo a estimativa nunca é inferior à real. Com `w = ⌈e/ε⌉` e `d = ⌈ln(1/δ)⌉`, o erro é ≤ ε·N com probabilidade ≥ 1−δ." },
    { t: 'src', ref: 'Sketches.countMin', title: 'Count-Min Sketch' },
    { t: 'callout', tone: 'trap', title: 'Sobrestima, nunca subestima', text: "O Count-Min sobrestima. Para os elementos raros, o erro absoluto ε·N pode ser maior do que a contagem real: o sketch é fiável para os **frequentes**, não para os raros. Para decidir «é a primeira vez que vejo isto?», usa Bloom." },
    { t: 'h', text: 'Misra-Gries: candidatos a heavy hitters' },
    { t: 'p', text: "Mantém no máximo `k-1` contadores. Elemento já conhecido: incrementa. Novo com espaço: adiciona. Novo sem espaço: **decrementa todos** (um «cancelamento» de `k` elementos distintos). Garantia: todo o elemento com frequência `> n/k` fica nos candidatos. É preciso uma segunda passagem (ou o Count-Min) para confirmar contagens." },
    { t: 'src', ref: 'Sketches.misraGries', title: 'Misra-Gries' },
    { t: 'complexity', rows: [
      { op: 'Count-Min: add / estimate', avg: 'O(d)', worst: 'O(d)', note: 'd = ln(1/δ), tipicamente 4 a 7' },
      { op: 'Count-Min: memória', avg: 'O(d·w)', worst: 'O(d·w)', note: 'independente do nº de chaves distintas' },
      { op: 'Misra-Gries', avg: 'O(1) amortizado', worst: 'O(k)', note: 'k-1 contadores; o pior caso é o decremento global' },
    ] },
    { t: 'h', text: 'De onde vem a garantia do Count-Min' },
    { t: 'p', text: "Fixa um elemento `x` e uma linha. A célula de `x` contém a contagem real mais o **ruído** dos outros elementos que colidiram nela. Com um hash que espalha uniformemente por `w` colunas, cada outro elemento cai nessa célula com probabilidade 1/w, por isso o ruído esperado é no máximo `N/w`. Com `w = e/ε`, isso é `εN/e`." },
    { t: 'list', items: [
      "**Uma linha**: pela desigualdade de Markov, a probabilidade de o ruído exceder `εN` (isto é, `e` vezes a média) é no máximo `1/e`.",
      "**d linhas**: a estimativa é o mínimo; só falha se **todas** as linhas falharem. Com hashes independentes, a probabilidade é no máximo `(1/e)^d`. Para ficar abaixo de δ basta `d = ln(1/δ)`.",
      "**Números concretos**: ε = 0,001 dá `w = ⌈2718,3⌉ = 2719`; δ = 0,01 dá `d = ⌈4,6⌉ = 5`. São 13 595 contadores `long`, cerca de 109 KB, **independentemente** de quantas chaves distintas passam.",
      "**Ler a garantia**: o erro é relativo ao total `N` do fluxo, não à contagem do elemento. Com N = 10⁹ e ε = 0,001, o erro admissível é 10⁶: irrelevante para um elemento com 10⁸ ocorrências, inútil para um com 500.",
    ] },
    { t: 'callout', tone: 'trap', title: 'O hash do laboratório parte de 32 bits', text: "O `idx` do laboratório mistura `String.hashCode()` com o número da linha. Serve para ensinar, mas duas strings com o **mesmo** `hashCode` (por exemplo `Aa` e `BB`) colidem em **todas** as linhas e ficam indistinguíveis; o mínimo não ajuda. Em produção, calcula um hash de 64 bits sobre os bytes da chave (MurmurHash3, xxHash) e deriva as `d` posições de duas metades: `h1 + i·h2`." },
    { t: 'h', text: 'Variantes e operações' },
    { t: 'list', items: [
      "**Actualização conservadora**: no `add`, incrementar só as células que estão no mínimo actual (subir cada célula para `max(célula, mínimo + 1)`). Continua a nunca subestimar e reduz o erro na prática; em troca, perde-se a possibilidade de decrementar.",
      "**Fusão**: dois sketches com as mesmas dimensões e os mesmos hashes fundem-se **somando as matrizes** célula a célula. É o que permite um sketch por instância ou por minuto, agregado depois.",
      "**Remoções**: decrementar as mesmas células funciona enquanto nenhuma contagem real ficar negativa. O Misra-Gries não suporta remoções.",
      "**Janelas e envelhecimento**: um sketch por intervalo de tempo (e somar os últimos k), ou dividir periodicamente todos os contadores por 2. O TinyLFU faz o segundo para que a frequência reflicta o passado recente.",
      "**Count Sketch**: cada linha soma +1 ou −1 conforme um segundo hash e a estimativa é a **mediana** das linhas. O erro passa a ser nos dois sentidos, mas sem viés, e depende da norma L2 do fluxo, o que é melhor em distribuições muito desiguais.",
      "**Contadores pequenos**: se só interessa «frequente ou não», contadores de 4 bits com saturação (como no Caffeine) reduzem a memória 16 vezes face a `long`.",
    ] },
    { t: 'h', text: 'Misra-Gries: quanto erra e alternativas' },
    { t: 'p', text: "Cada decremento global remove `k` ocorrências do fluxo (as `k−1` dos contadores e a do elemento que chegou), por isso há no máximo `n/k` decrementos. Logo, para qualquer elemento com frequência real `f`, o contador `c` satisfaz `f − n/k ≤ c ≤ f`: **subestima**, no máximo `n/k`. É o oposto do Count-Min, que sobrestima. Um elemento com `f > n/k` fica com `c > 0` e por isso sobrevive." },
    { t: 'list', items: [
      "**Custo amortizado**: o decremento global percorre `k−1` contadores, mas só acontece depois de pelo menos `k−1` incrementos que o «pagam». O(1) amortizado por elemento.",
      "**Space-Saving** (Metwally et al.): em vez de decrementar todos, substitui o contador **mínimo** pelo elemento novo e incrementa-o. Mesma memória, sobrestima em vez de subestimar, e mantém naturalmente uma lista ordenada dos candidatos.",
      "**k = 2**: o Misra-Gries com um único contador é o voto maioritário de Boyer-Moore (exercício abaixo).",
      "**Fundir**: somar os contadores de dois sumários, subtrair a todos o k-ésimo maior valor e descartar os não positivos mantém a garantia. Serve para fluxos particionados por várias instâncias.",
    ] },
    { t: 'h', text: 'Top-K contínuo: sketch + conjunto pequeno' },
    { t: 'p', text: "O Count-Min estima frequências mas **não enumera** chaves: não se pode perguntar «quais são as maiores?». A combinação habitual guarda à parte um conjunto de K candidatos e usa o sketch como juiz." },
    { t: 'code', title: 'Top-K com Count-Min e um mapa de K entradas', code: `// cm: Count-Min; top: Map<String, Long> com no máximo K entradas
void onEvent(String x) {
    cm.add(x);
    long est = cm.estimate(x);
    if (top.containsKey(x) || top.size() < K) { top.put(x, est); return; }
    var min = Collections.min(top.entrySet(), Map.Entry.comparingByValue());  // O(K); K é pequeno
    if (est > min.getValue()) { top.remove(min.getKey()); top.put(x, est); }
}` },
    { t: 'complexity', title: 'Que estrutura para que pergunta', rows: [
      { op: 'Já vi este elemento?', avg: 'O(k)', worst: 'O(k)', note: 'Bloom filter (módulo de probabilísticas); falsos positivos' },
      { op: 'Quantos distintos?', avg: 'O(1)', worst: 'O(1)', note: 'HyperLogLog; erro relativo ~1,04/√m' },
      { op: 'Quantas vezes vi x?', avg: 'O(d)', worst: 'O(d)', note: 'Count-Min; sobrestima até ε·N' },
      { op: 'Quais passam de n/k?', avg: 'O(1) amortizado', worst: 'O(k)', note: 'Misra-Gries ou Space-Saving; O(k) memória' },
      { op: 'Contagem exacta', avg: 'O(1)', worst: 'O(1)', note: '`HashMap`; memória O(chaves distintas)' },
    ] },
    { t: 'callout', tone: 'tip', title: 'Primeiro pergunta se precisas de aproximar', text: "Se as chaves distintas cabem em memória (alguns milhões de pratos × bairros cabem), um `HashMap<String, LongAdder>` exacto é mais simples e não tem erro. Os sketches justificam-se quando a cardinalidade é ilimitada ou desconhecida (IPs, termos de pesquisa livres, URLs) ou quando o estado tem de ser enviado e fundido entre máquinas." },
    { t: 'callout', tone: 'real', title: 'Mundo real', text: "Termos mais pesquisados e hashtags em tendência, detecção de DDoS (IPs com tráfego anormal), telemetria (Redis `TOPK`/`CMS` no módulo RedisBloom), estimativa de frequência em bases de dados (estatísticas de cardinalidade), e TinyLFU, a política de admissão do Caffeine, que usa um Count-Min para frequência." },
    { t: 'usecase', title: 'Pratos em tendência por bairro', context: "O Pede Aqui quer mostrar «mais pedidos agora» por bairro, para milhares de bairros × pratos, actualizado em tempo real.", problem: "Um contador por (bairro, prato) cresce sem limite e exige memória e coordenação.", solution: "Um Count-Min por janela de tempo e por região, com `ε = 0,001` e `δ = 0,01` (~2.7 mil colunas × 5 linhas). Em paralelo, Misra-Gries com k=20 guarda os candidatos a top. Os candidatos são ordenados pela estimativa do Count-Min.", rejected: ["`HashMap` global: memória sem limite e contenção em escrita.", "SQL `GROUP BY` em cada pedido: custo de leitura incompatível com tempo real."] },
    { t: 'interview', level: 'Difícil', title: 'Elementos mais frequentes num fluxo', statement: "Num fluxo de `n` strings que não cabe em memória, encontra todas as que ocorrem mais de `n/k` vezes, usando O(k) memória.", steps: [
      { title: 'Impossível exacto?', text: "Exactos precisam de uma contagem por chave distinta. Com O(k) memória é preciso aceitar candidatos e não contagens exactas." },
      { title: 'Caso k=2 (voto maioritário)', text: "Boyer-Moore: um candidato e um contador; igual soma, diferente subtrai; se zero, troca. Se existir maioria, é o candidato." },
      { title: 'Generalização', text: "Misra-Gries: `k-1` contadores. Quando chega um elemento novo e não há espaço, decrementar todos remove `k` elementos distintos de cada vez." },
      { title: 'Porque funciona', text: "Cada decremento global elimina `k` ocorrências (uma de cada de `k` valores distintos). No máximo `n/k` rondas assim; um elemento com mais de `n/k` ocorrências sobrevive." },
      { title: 'Código', text: "Atenção ao `removeIf` dos contadores a zero.", ref: 'Sketches.misraGries' },
      { title: 'Segunda passagem', text: "Os candidatos podem ser falsos positivos: confirmar contando-os numa segunda passagem (ou com Count-Min)." },
    ], complexity: 'O(n) tempo amortizado, O(k) espaço.', followups: ['E se o fluxo for distribuído? (os sumários Misra-Gries são fundíveis)', 'Top-K ordenado? (Count-Min + min-heap de tamanho K)'] },
    { t: 'interview', level: 'Fácil', title: 'Elemento maioritário', statement: "Dado `int[] a` em que um valor ocorre **mais de** `n/2` vezes, devolve-o em O(n) tempo e O(1) espaço.", steps: [
      { title: 'Linhas de base', text: "`HashMap` de contagens: O(n) tempo, O(n) espaço. Ordenar e devolver o elemento do meio: O(n log n). Ambas correctas; a pergunta pede melhor." },
      { title: 'Ideia do cancelamento', text: "Emparelha cada ocorrência do maioritário com uma ocorrência de outro valor e descarta os pares. Como o maioritário tem mais de metade, sobra pelo menos uma ocorrência dele." },
      { title: 'Um candidato, um contador', text: "Igual ao candidato: soma. Diferente: subtrai (cancela um par). Contador a zero: o próximo elemento passa a candidato." },
      { title: 'Código', text: "É o Misra-Gries com k = 2.", code: `int majority(int[] a) {
    int cand = 0, count = 0;
    for (int x : a) {
        if (count == 0) cand = x;
        count += (x == cand) ? 1 : -1;
    }
    return cand;   // se a maioria não for garantida: segunda passagem a contar cand
}` },
      { title: 'O que o algoritmo não garante', text: "Se não existir maioria, devolve um valor qualquer. O contador final também **não** é a frequência. Sem a garantia do enunciado, a segunda passagem é obrigatória." },
    ], complexity: 'O(n) tempo, O(1) espaço.', followups: ['Todos os que ocorrem mais de n/3 vezes? (dois candidatos e dois contadores, depois verificar)', 'E num fluxo distribuído? (Misra-Gries por partição e fusão dos sumários)'] },
    { t: 'quiz', questions: [
      { q: "Porque o Count-Min usa o mínimo das linhas?", options: ["É mais rápido", "Colisões só inflacionam; o mínimo é a célula menos contaminada", "Para ordenar", "Por convenção"], answer: 1, why: "Cada célula é ≥ à contagem real, por isso a menor é a melhor estimativa." },
      { q: "O que garante Misra-Gries com k-1 contadores?", options: ["Contagens exactas", "Todo o elemento com frequência > n/k está nos candidatos", "Ordem do top", "Nenhum falso positivo"], answer: 1, why: "Garante cobertura (sem falsos negativos acima de n/k), mas pode ter falsos positivos." },
      { q: "Num Count-Min com ε = 0,001 e um fluxo de N = 10⁹ eventos, que erro pode ter a estimativa de um elemento?", options: ["Até 0,1% da contagem do próprio elemento", "Até cerca de 10⁶ acima da contagem real, seja qual for a frequência do elemento", "Até 10⁶ abaixo da contagem real", "Nenhum, com probabilidade 1−δ"], answer: 1, why: "O erro é ε·N, relativo ao total do fluxo, e sempre por excesso. Para elementos raros pode ser muito maior do que a contagem real." },
      { q: "Como se fundem dois Count-Min de duas instâncias?", options: ["Não é possível", "Somando as matrizes célula a célula, se tiverem as mesmas dimensões e os mesmos hashes", "Tomando o mínimo célula a célula", "Concatenando as linhas"], answer: 1, why: "Cada célula é uma soma de contagens; somar células correspondentes equivale a ter processado os dois fluxos no mesmo sketch." },
    ] },
    { t: 'sources', items: [
      { label: 'Metwally, Agrawal & El Abbadi (2005), Efficient Computation of Frequent and Top-k Elements in Data Streams (Space-Saving)', url: 'https://link.springer.com/chapter/10.1007/978-3-540-30570-5_27' },
      { label: 'Charikar, Chen & Farach-Colton (2002), Finding Frequent Items in Data Streams (Count Sketch)', url: 'https://link.springer.com/chapter/10.1007/3-540-45465-9_59' },
      { label: 'Boyer & Moore (1991), MJRTY: A Fast Majority Vote Algorithm', url: 'https://www.cs.utexas.edu/~moore/best-ideas/mjrty/' },
      { label: 'Cormode & Muthukrishnan (2005), An improved data stream summary: the count-min sketch', url: 'https://www.sciencedirect.com/science/article/pii/S0196677403001913' },
      { label: 'Misra & Gries (1982), Finding repeated elements', url: 'https://www.sciencedirect.com/science/article/pii/0167642382900120' },
      { label: 'Einziger et al. (2017), TinyLFU', url: 'https://dl.acm.org/doi/10.1145/3149371' },
      { label: 'Redis Docs: Count-min sketch', url: 'https://redis.io/docs/latest/develop/data-types/probabilistic/count-min-sketch/' },
    ] },
  ],
}
