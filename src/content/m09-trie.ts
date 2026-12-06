import type { Module } from '../types'
export const m09: Module = {
  id: 'trie', part: 'Parte 3 · Árvores', title: 'Trie: prefixos, autocomplete e variantes', icon: '🔤', minutes: 45,
  summary: 'Árvore de prefixos, custo O(L), compressão (radix, FST) e limites de memória.',
  blocks: [
    { t: 'p', text: "Uma **trie** (árvore de prefixos) guarda strings carácter a carácter: cada aresta é um símbolo e o caminho da raiz a um nó é um prefixo. Pesquisa, inserção e `startsWith` custam O(L), com L o comprimento da chave, **independentemente** do número de chaves. Prefixos comuns são partilhados." },
    { t: 'viz', title: 'Inserção e autocomplete', caption: 'Repara em «car»: carro e cara partilham o prefixo. Em «cão», o «ã» é um carácter diferente de «a».', variants: [{ label: 'Trie', kind: 'trie' }] },
    { t: 'src', ref: 'Trie.insert', title: 'Inserção' },
    { t: 'src', ref: 'Trie.autocomplete', title: 'Autocomplete por DFS com backtracking' },
    { t: 'complexity', rows: [
      { op: '`insert` / `contains` / `startsWith`', avg: 'O(L)', worst: 'O(L)', note: 'L = tamanho da chave' },
      { op: 'Autocomplete (k resultados)', avg: 'O(L + soma dos tamanhos explorados)', worst: '—', note: 'limitar com `limit` ou guardar top-k por nó' },
      { op: 'Espaço', avg: 'O(total de caracteres)', worst: 'O(alfabeto × nós)', note: 'array de 26 filhos é rápido mas gasta memória' },
    ] },
    { t: 'h', text: 'Decisões de implementação' },
    { t: 'list', items: [
      "**Filhos em `Map`** (TreeMap/HashMap): memória proporcional ao uso, suporta Unicode. **Array[26]**: acesso mais rápido, desperdício se esparso.",
      "**Radix tree / Patricia**: comprime cadeias de nós com um só filho em arestas com strings. Usada em tabelas de encaminhamento IP (longest-prefix match) e no Linux.",
      "**FST** (finite state transducer): partilha também sufixos; é o dicionário de termos do Lucene/Elasticsearch, muito compacto.",
      "**Unicode**: um `char` Java é uma unidade UTF-16, não um carácter visível. Para texto com acentos compostos ou emoji, normaliza (NFC) e itera por *code points*.",
    ] },
    { t: 'callout', tone: 'trap', title: 'Memória', text: "Uma trie ingénua com `HashMap<Character, Node>` por nó custa dezenas de bytes por carácter. Para milhões de palavras compensa uma radix tree, um array ordenado com pesquisa binária (também suporta `startsWith` via lower bound) ou um serviço de pesquisa dedicado." },
    { t: 'h', text: 'Por dentro: quanto custa um nó' },
    { t: 'p', text: "A trie do laboratório usa `TreeMap<Character, Node>` por nó: memória proporcional aos filhos que existem e sugestões já em ordem lexicográfica, ao preço de uma pesquisa O(log σ) por carácter (σ = tamanho do alfabeto) e de vários objectos por aresta (`Character`, entrada do mapa, nó). A alternativa clássica para alfabetos pequenos e fixos é um array de filhos indexado pelo carácter." },
    { t: 'code', title: 'Nó com array fixo (só a–z)', code: `final class Node {
    final Node[] next = new Node[26];   // next[c - 'a']
    boolean end;
}

void insert(Node root, String w) {
    Node n = root;
    for (int i = 0; i < w.length(); i++) {
        int c = w.charAt(i) - 'a';
        if (n.next[c] == null) n.next[c] = new Node();
        n = n.next[c];
    }
    n.end = true;
}` },
    { t: 'p', text: "O array dá um acesso directo por carácter, sem hashing nem comparações, mas **cada nó paga os 26 lugares mesmo que só use um**: numa JVM de 64 bits com compressed oops, o array ocupa tipicamente 120 bytes (16 de cabeçalho + 26 referências de 4 bytes), a que se soma o próprio objecto `Node`. Perto da raiz os nós são densos e o array compensa; nas folhas, onde está a maioria dos nós, quase todos os lugares ficam a `null`. Os valores exactos dependem da JVM e das flags; mede com JOL." },
    { t: 'list', items: [
      "**Array fixo**: o mais rápido; só para alfabetos pequenos e conhecidos (a–z, dígitos, bits).",
      "**`HashMap` por nó**: O(1) médio por carácter, qualquer alfabeto, sem ordem; o mais pesado em memória.",
      "**`TreeMap` por nó**: O(log σ), ordem lexicográfica de graça (útil no autocomplete).",
      "**Híbrido**: array nos primeiros níveis (densos), mapa ou lista ordenada nos seguintes. É o que fazem as implementações cuidadas.",
    ] },
    { t: 'h', text: 'Trie, HashMap ou TreeMap? A comparação honesta' },
    { t: 'p', text: "Para **pesquisa exacta**, a trie não ganha a um `HashSet<String>`: calcular o hash de uma string também é O(L) (e a `String` guarda-o em cache depois da primeira vez), e o `equals` final é outro O(L). O que o hash não sabe fazer é responder a perguntas sobre **prefixos** ou sobre **ordem**. É aí que a trie se justifica." },
    { t: 'complexity', title: 'n chaves de comprimento L, alfabeto σ', rows: [
      { op: '`HashSet<String>`: pertença exacta', avg: 'O(L)', worst: 'O(L + colisões)', note: 'sem prefixos nem ordem' },
      { op: '`TreeSet<String>`: pertença / prefixo', avg: 'O(L · log n)', worst: 'O(L · log n)', note: 'cada comparação de strings custa até O(L)' },
      { op: 'Array ordenado + pesquisa binária', avg: 'O(L · log n)', worst: 'O(L · log n)', note: 'o mais compacto; inserções O(n)' },
      { op: 'Trie: pertença / prefixo', avg: 'O(L)', worst: 'O(L · log σ)', note: 'independente de n; o log σ só aparece com filhos em `TreeMap`' },
    ] },
    { t: 'p', text: "Antes de escrever uma trie, verifica se o JDK já resolve: um `TreeSet` responde a «todas as chaves com este prefixo» com uma vista por intervalo, sem código novo." },
    { t: 'code', title: 'Prefixos com TreeSet, sem trie', code: `NavigableSet<String> nomes = new TreeSet<>(List.of("polana", "ponta", "praia", "matola"));

// tudo o que começa por "po": intervalo ["po", "po\\uffff")
SortedSet<String> hits = nomes.subSet("po", "po" + Character.MAX_VALUE);
// -> [polana, ponta]` },
    { t: 'callout', tone: 'tip', title: 'Regra prática', text: "Poucas dezenas de milhares de chaves e sugestões simples: `TreeSet`/array ordenado chega e gasta muito menos memória. Trie quando precisas de avançar **um carácter de cada vez** (teclas, DFS numa grelha, longest-prefix match) ou de guardar informação **por prefixo** (contagens, top-k)." },
    { t: 'h', text: 'Autocomplete a sério: top-k por nó' },
    { t: 'p', text: "O autocomplete por DFS custa o tamanho da subárvore do prefixo: para «p» numa cidade inteira são milhares de nós por tecla. A solução de produção é **pré-calcular**: cada nó guarda as `k` melhores sugestões da sua subárvore (por popularidade). A consulta passa a O(L + k); a inserção passa a O(L · k), porque actualiza a lista de cada nó do caminho. Troca-se memória (k referências por nó) e trabalho na escrita por leituras rápidas e previsíveis, o que é a troca certa quando há muito mais teclas do que restaurantes novos." },
    { t: 'callout', tone: 'trap', title: 'Popularidade que muda', text: "Se a popularidade for actualizada a cada pedido, o top-k de todos os prefixos do nome tem de ser revisto. Em vez de mutar a trie em produção, reconstrói-a periodicamente a partir da base de dados e troca a referência de uma vez (a trie antiga continua a servir leituras até ser substituída). Estrutura imutável + troca atómica evita locks no caminho de leitura." },
    { t: 'h', text: 'Remover uma palavra e podar' },
    { t: 'p', text: "Desligar a flag `end` basta para a palavra deixar de existir, mas deixa nós mortos. A remoção completa desce recursivamente e, ao voltar, apaga cada nó que ficou sem filhos e sem `end`. Um nó partilhado com outra palavra nunca é apagado, porque ainda tem filhos ou marca o fim de outra chave." },
    { t: 'code', title: 'Remoção com poda (nó com Map de filhos)', code: `// devolve true se o nó ficou inútil e o pai o pode apagar
boolean remove(Node n, String w, int i) {
    if (i == w.length()) {
        n.end = false;
    } else {
        Node kid = n.kids.get(w.charAt(i));
        if (kid == null) return false;                     // a palavra não existe
        if (remove(kid, w, i + 1)) n.kids.remove(w.charAt(i));
    }
    return !n.end && n.kids.isEmpty();
}` },
    { t: 'h', text: 'A mesma ideia noutros alfabetos' },
    { t: 'list', items: [
      "**Trie binária**: as chaves são inteiros, lidos bit a bit do mais significativo para o menos. Resolve «máximo XOR de dois números» em O(32) por consulta (módulo de bits) e é a base do longest-prefix match em encaminhamento IP.",
      "**Aho-Corasick**: uma trie com todos os padrões mais ligações de falha (como o KMP, módulo de strings). Encontra todas as ocorrências de todos os padrões num texto numa só passagem: O(texto + padrões + ocorrências). Usado em filtros de palavras proibidas e detecção de assinaturas.",
      "**Ternary search tree**: cada nó tem três filhos (menor, igual, maior). Mais compacta que o array de filhos, suporta alfabetos grandes, e continua a responder a prefixos.",
      "**Trie de sufixos / suffix array**: indexa todos os sufixos de um texto para procurar qualquer substring; na prática usa-se o suffix array por ser muito mais compacto.",
    ] },
    { t: 'usecase', title: 'Pesquisa de restaurantes e bairros com prefixo', context: 'A caixa de pesquisa do Pede Aqui sugere restaurantes, pratos e bairros enquanto o cliente escreve (Polana, Sommerschield, Maxaquene…), com latência alvo < 50 ms.', problem: 'Um `LIKE \'pol%\'` por tecla multiplica a carga na base de dados; um `contains` sobre 40 000 nomes custa O(N·L).', solution: 'Trie em memória por cidade, com popularidade guardada nos nós (top-5 por prefixo pré-calculado). Cada tecla é uma descida de um nível: O(1) incremental. Reconstrução periódica a partir da base de dados.', rejected: ['Elasticsearch: excelente para relevância e erros de escrita; para sugestões simples é mais infraestrutura do que o necessário.', 'Cache de resultados por prefixo: ajuda, mas não substitui a estrutura; o prefixo «p», «po», «pol» são entradas distintas.'] },
    { t: 'interview', level: 'Médio', title: 'Implementar uma Trie com insert, search e startsWith', statement: 'Implementa a classe com `insert(word)`, `search(word)` e `startsWith(prefix)`.', steps: [
      { title: 'Estrutura do nó', text: "Cada nó: mapa de filhos e uma flag `end` que marca fim de palavra. A flag é necessária para distinguir `search(\"ca\")` de `startsWith(\"ca\")`." },
      { title: 'Insert', text: "Descer criando nós em falta (`computeIfAbsent`) e marcar `end` no último.", ref: 'Trie.insert' },
      { title: 'Search e startsWith partilham a descida', text: "Uma função auxiliar `find(prefix)` devolve o nó final ou `null`. `search` exige `end`; `startsWith` só exige não-nulo." },
      { title: 'Casos limite', text: "String vazia (a raiz pode marcar `end`), palavras repetidas, prefixo maior que qualquer palavra, caracteres fora do alfabeto." },
    ], complexity: 'O(L) por operação.', followups: ['Remover uma palavra e podar nós inúteis? (recursão que devolve se o nó pode ser apagado)', 'Pesquisa com curinga «.»? (DFS nas ramificações)'] },
    { t: 'interview', level: 'Difícil', title: 'Palavras numa grelha (Word Search II)', statement: 'Dada uma grelha de letras e uma lista de palavras, devolve as palavras que se formam por células adjacentes sem reutilizar a mesma célula.', steps: [
      { title: 'Por palavra, DFS', text: "Para cada palavra, DFS a partir de cada célula: O(P · M · N · 4^L). Repete trabalho enorme porque muitas palavras partilham prefixos." },
      { title: 'Inverter a perspectiva', text: "Construir uma trie com **todas** as palavras e fazer uma única DFS na grelha, a avançar na trie em paralelo. Se o prefixo actual não existe na trie, **podar** imediatamente." },
      { title: 'Detalhes de correcção', text: "Marcar a célula como visitada durante a descida e repor (backtracking). Guardar a palavra completa no nó final para evitar reconstruir a string, e anulá-la depois de encontrada para não repetir resultados." },
      { title: 'Esboço', text: 'Trie + DFS com poda (testado).', ref: 'WordSearch.find' },
    ], complexity: 'O(M·N·4^L) no pior caso, mas a poda pela trie reduz drasticamente na prática; espaço O(total de letras das palavras).', followups: ['Como evitar explorar ramos já esgotados? (remover nós folha sem palavra após exploração)', 'E se a lista de palavras for enorme? (distribuir por trie por prefixo)'] },
    { t: 'interview', level: 'Médio', title: 'Sugestões de pesquisa a cada tecla', statement: 'Dada uma lista de produtos (distintos) e uma palavra `searchWord`, devolve, depois de cada carácter escrito, até 3 produtos com esse prefixo, por ordem lexicográfica.', steps: [
      { title: 'Força bruta', text: "Para cada prefixo, filtrar todos os produtos com `startsWith` e ordenar: O(L · n · L) mais ordenações repetidas. Funciona, mas repete o mesmo trabalho a cada tecla." },
      { title: 'Observação: ordenar uma vez', text: "Num array ordenado, as chaves com o mesmo prefixo ficam **contíguas**. O primeiro candidato é o lower bound do prefixo; os 3 resultados, se existirem, são os 3 elementos seguintes que ainda começam pelo prefixo." },
      { title: 'Pesquisa binária por tecla', text: "`Arrays.binarySearch` devolve `-(ponto de inserção) - 1` quando não encontra; esse ponto de inserção é o lower bound. Como o prefixo só cresce, o lower bound nunca recua: a pesquisa seguinte pode começar em `lo`.", code: `List<List<String>> suggest(String[] products, String word) {
    Arrays.sort(products);
    var out = new ArrayList<List<String>>();
    int lo = 0;
    for (int k = 1; k <= word.length(); k++) {
        String prefix = word.substring(0, k);
        int i = Arrays.binarySearch(products, lo, products.length, prefix);
        if (i < 0) i = -i - 1;                         // ponto de inserção = lower bound
        var row = new ArrayList<String>();
        for (int j = i; j < Math.min(i + 3, products.length) && products[j].startsWith(prefix); j++)
            row.add(products[j]);
        out.add(row);
        lo = i;
    }
    return out;
}` },
      { title: 'E com trie?', text: "Inserir todos os produtos numa trie com filhos ordenados e, a cada tecla, descer um nível e fazer DFS limitada a 3 resultados; ou guardar o top-3 em cada nó durante a inserção e responder em O(1) por tecla. Mais código e mais memória; compensa quando há **muitas** consultas sobre o mesmo catálogo." },
      { title: 'Escolher e justificar', text: "Uma consulta única: ordenar + pesquisa binária (pouco código, memória mínima). Serviço com milhões de consultas e catálogo estável: trie com top-k por nó. Dizer as duas e o critério de escolha vale mais do que qualquer uma isolada." },
    ], complexity: 'Ordenação O(n log n · L) + O(L · (L log n)) nas consultas; espaço O(1) extra além da saída. Com trie e top-3 por nó: construção O(total de caracteres), O(1) por tecla.', followups: ['E se houver produtos repetidos? (`binarySearch` pode devolver qualquer um dos iguais: escreve o lower bound à mão)', 'Como ordenar por popularidade em vez de alfabeticamente? (top-k por nó com um heap pequeno, módulo de heaps)'] },
    { t: 'quiz', questions: [
      { q: 'Porque a trie precisa de uma flag `end` por nó?', options: ['Para ordenar', 'Para distinguir um prefixo de uma palavra inserida', 'Para poupar memória', 'Para o GC'], answer: 1, why: '"ca" é prefixo de "casa" mas só é palavra se foi inserida.' },
      { q: 'O custo de `startsWith` numa trie depende de…', options: ['número de palavras', 'tamanho do prefixo', 'tamanho do alfabeto apenas', 'altura de uma AVL'], answer: 1, why: 'Desce-se um nível por carácter do prefixo: O(L).' },
      { q: 'Para testar apenas se uma palavra pertence a um conjunto fixo, o que ganha a trie face a um `HashSet<String>`?', options: ['É assintoticamente mais rápida', 'Nada de relevante: ambos custam O(L); a trie só compensa com prefixos ou ordem', 'Usa sempre menos memória', 'Evita o `equals`'], answer: 1, why: 'Calcular o hash também percorre os L caracteres. A vantagem da trie está nas operações por prefixo e na partilha de prefixos, não na pesquisa exacta.' },
      { q: 'Queres encontrar, num texto longo, todas as ocorrências de 10 000 palavras proibidas numa só passagem. Que estrutura?', options: ['Uma `HashMap` por palavra', 'Aho-Corasick: trie dos padrões com ligações de falha', 'Pesquisa binária', 'Uma AVL de sufixos'], answer: 1, why: 'A trie partilha os prefixos dos padrões e as ligações de falha evitam recuar no texto: O(texto + padrões + ocorrências).' },
    ] },
    { t: 'sources', items: [
      { label: 'Aho & Corasick (1975), Efficient string matching: an aid to bibliographic search', url: 'https://dl.acm.org/doi/10.1145/360825.360855' },
      { label: 'Java SE 25: TreeSet (subSet, vistas por intervalo)', url: 'https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/TreeSet.html' },
      { label: 'Fredkin (1960), "Trie Memory", CACM', url: 'https://dl.acm.org/doi/10.1145/367390.367400' },
      { label: 'Sedgewick & Wayne, 5.2 Tries', url: 'https://algs4.cs.princeton.edu/52trie/' },
      { label: 'Lucene: FST (org.apache.lucene.util.fst)', url: 'https://lucene.apache.org/core/' },
      { label: 'Morrison (1968), PATRICIA', url: 'https://dl.acm.org/doi/10.1145/321479.321481' },
    ] },
  ],
}
