import type { Module } from '../types'
export const m23: Module = {
  id: 'strings', part: 'Parte 2 · Ordenação e pesquisa', title: 'Strings: KMP, Rabin-Karp e palíndromos', icon: '🔤', minutes: 55,
  summary: 'Pesquisa de padrões em tempo linear, hash rolante e expansão a partir do centro.',
  blocks: [
    { t: 'p', text: "A pesquisa ingénua de um padrão de tamanho `m` num texto de tamanho `n` é **O(n·m)** no pior caso: quando falha, recua o texto e recomeça. KMP e Rabin-Karp evitam esse recuo de maneiras diferentes." },
    { t: 'h', text: 'Strings em Java por dentro' },
    { t: 'list', items: [
      "**Imutáveis**: qualquer «alteração» cria um objecto novo. `s += x` num ciclo copia o prefixo de cada vez, O(n²) no total; acumula num `StringBuilder`.",
      "**Compact strings (desde o Java 9, JEP 254)**: por baixo há um `byte[]` e um indicador de codificação. Texto que cabe em Latin-1 gasta 1 byte por carácter; basta um carácter fora desse conjunto para a string inteira passar a UTF-16, 2 bytes por carácter.",
      "**`char` não é um carácter**: é uma unidade UTF-16. Caracteres fora do plano básico (emojis, por exemplo) ocupam **dois** `char` (par substituto). `length()` conta unidades, `charAt(i)` pode devolver meio carácter, e inverter com um ciclo sobre `char` parte os pares. Para percorrer caracteres reais usa `codePoints()`.",
      "**`hashCode()`** é o polinómio `s[0]·31^(n−1) + … + s[n−1]` em aritmética de 32 bits, calculado uma vez e guardado no objecto: por isso strings são boas chaves de `HashMap`. É um hash polinomial como o do Rabin-Karp, mas fixo e público (logo previsível para um atacante).",
      "**`substring`** copia os caracteres (desde o Java 7u6): O(k) em tempo e memória, sem prender a string original. Cortar repetidamente dentro de um ciclo é outro O(n²) escondido; trabalha com índices.",
      "**`equals` e não `==`**: `==` compara referências. Funciona «por acaso» com literais (estão no pool de strings) e falha com strings criadas em tempo de execução.",
    ] },
    { t: 'callout', tone: 'trap', title: 'Texto português: acentos, maiúsculas e normalização', text: "«é» pode ser um único code point (U+00E9) ou `e` seguido de um acento combinante (U+0301): no ecrã são iguais, para `equals` são diferentes. Antes de comparar, indexar ou procurar texto vindo de utilizadores, normaliza com `java.text.Normalizer.normalize(s, Normalizer.Form.NFC)`. Para ignorar maiúsculas usa `toLowerCase(Locale.ROOT)`: sem `Locale`, o resultado depende da configuração da máquina (em turco, `I` minúsculo não é `i`). Uma pesquisa por «pao» que deva encontrar «Pão» precisa ainda de remover os acentos: normalizar em NFD e eliminar as marcas combinantes." },
    { t: 'h', text: 'KMP: nunca recuar no texto' },
    { t: 'p', text: "A **tabela de prefixo** `pi[i]` guarda o tamanho da maior *borda* própria de `p[0..i]` (um prefixo que também é sufixo). Quando há um desencontro depois de `k` caracteres certos, já sabemos que os últimos `pi[k-1]` caracteres do texto coincidem com o início do padrão, por isso continuamos de aí, sem reler." },
    { t: 'src', ref: 'Strings.kmp', title: 'KMP: tabela de prefixo e pesquisa' },
    { t: 'callout', tone: 'info', title: 'Porque é O(n + m)?', text: "`k` aumenta no máximo uma vez por carácter do texto e cada recuo `k = pi[k-1]` diminui `k`. O total de recuos nunca excede o total de avanços (análise amortizada)." },
    { t: 'h', text: 'A tabela de prefixo passo a passo' },
    { t: 'p', text: "Para o padrão `ababaca` a tabela é `[0, 0, 1, 2, 3, 0, 1]`. Lê-se assim: `ababa` (índice 4) tem a borda `aba`, de tamanho 3; ao acrescentar `c` nenhuma borda sobrevive (0); `ababaca` termina em `a`, que é também o primeiro carácter (1). Quando a pesquisa falha depois de acertar `ababa`, não recomeça do zero: continua com `k = 3`, porque os últimos três caracteres lidos (`aba`) já são o início do padrão." },
    { t: 'list', items: [
      "**Construção**: é a pesquisa do padrão em si próprio, deslocado uma posição. Para estender uma borda de tamanho `k`, compara `p[i]` com `p[k]`; se falhar, tenta a borda seguinte mais curta, `k = pi[k−1]` (a borda da borda).",
      "**Caso extremo**: `aaaa` dá `[0, 1, 2, 3]`. Um padrão destes contra um texto `aaaa…ab` é o pior caso da pesquisa ingénua e o teste que apanha tabelas mal construídas.",
      "**Período**: `n − pi[n−1]` é o menor deslocamento com que a string coincide consigo própria. Se dividir `n`, a string é uma repetição desse bloco: `abcabcabc` tem `pi[8] = 6`, período 3.",
      "**Todas as ocorrências**: depois de um acerto completo (`k == m`), continuar com `k = pi[m−1]` permite encontrar ocorrências sobrepostas (`aa` em `aaaa` ocorre 3 vezes).",
    ] },
    { t: 'callout', tone: 'info', title: 'A família: função Z e Aho-Corasick', text: "A **função Z** (`z[i]` = maior prefixo comum entre a string e o seu sufixo que começa em `i`) resolve os mesmos problemas em O(n) e muita gente acha-a mais fácil de raciocinar: procura-se `p` em `t` calculando Z de `p + separador + t`. O **Aho-Corasick** generaliza o KMP a um dicionário: constrói uma trie com os padrões (módulo de trie) e acrescenta a cada nó uma ligação de falha, que é a tabela de prefixo aplicada à trie. Um único varrimento do texto encontra todas as ocorrências de todos os padrões." },
    { t: 'h', text: 'Rabin-Karp: comparar hashes' },
    { t: 'p', text: "Calcula-se o hash do padrão e o da janela do texto; a janela desliza em O(1) retirando o carácter que sai e acrescentando o que entra. Só se os hashes forem iguais se compara de facto. É a base da detecção de plágio e de pesquisa de **vários padrões** em simultâneo (um conjunto de hashes)." },
    { t: 'src', ref: 'Strings.rabinKarp', title: 'Rabin-Karp com hash rolante' },
    { t: 'callout', tone: 'trap', title: 'Hash igual não é texto igual', text: "Colisões existem. Sem a confirmação `regionMatches` o resultado pode estar errado. Com módulo primo e base boa, o esperado é O(n + m), mas o pior caso continua a ser O(n·m)." },
    { t: 'h', text: 'Hash rolante por dentro' },
    { t: 'p', text: "O hash da janela é um polinómio na base `b`, módulo `M`: `H = (s₀·b^(m−1) + s₁·b^(m−2) + … + s_(m−1)) mod M`. Deslizar uma posição é retirar o termo de maior grau, multiplicar tudo por `b` e somar o carácter novo. Três operações, independentemente de `m`:" },
    { t: 'code', title: 'Deslizar a janela em O(1)', code: `// pow = b^(m-1) mod M, calculado uma vez. Com M ≈ 10⁹ e b < M, os produtos cabem em long.
static long roll(long h, char out, char in, long pow, long b, long M) {
    h = (h - out * pow % M + M) % M;     // retirar o carácter que sai (+ M: ver armadilha abaixo)
    return (h * b + in) % M;             // deslocar e acrescentar o que entra
}` },
    { t: 'list', items: [
      "**`%` em Java segue o sinal do dividendo**: `-7 % 5` é `-2`, não `3`. Depois de uma subtracção soma-se `M` antes do `%` (ou usa-se `Math.floorMod`). Esquecer isto dá hashes negativos e falhas intermitentes.",
      "**Overflow**: com `int` os produtos transbordam e o resultado deixa de ser o resto correcto; usar `long` com `M` até ~10⁹, ou assumir aritmética módulo 2⁶⁴ de propósito (mais rápida, mas com entradas adversárias conhecidas).",
      "**Probabilidade de colisão**: para um `M` primo grande e base escolhida ao acaso, duas janelas diferentes colidem com probabilidade da ordem de `m/M`. Com n janelas contam-se ~n comparações: usa `M` grande, ou dois hashes independentes.",
      "**Base e módulo fixos são atacáveis**: quem conhece os parâmetros constrói entradas que colidem sempre e força o pior caso O(n·m). Em código exposto a input hostil, sorteia a base no arranque.",
      "**Para lá da pesquisa**: o mesmo hash por prefixos (`hash(l..r)` em O(1) a partir de hashes acumulados) permite comparar substrings em O(1), base de soluções para «maior substring repetida» com pesquisa binária no comprimento.",
    ] },
    { t: 'h', text: 'Maior palíndromo' },
    { t: 'src', ref: 'Strings.longestPalindrome', title: 'Expandir a partir de cada centro' },
    { t: 'callout', tone: 'tip', title: 'Centros pares e ímpares', text: "Há `2n-1` centros: cada carácter e cada espaço entre dois. Esquecer os centros pares (\"abba\") é o erro clássico. Manacher resolve em O(n), mas raramente é pedido." },
    { t: 'complexity', rows: [
      { op: 'Pesquisa ingénua', avg: 'O(n·m)', worst: 'O(n·m)', note: 'simples; ok para padrões curtos' },
      { op: 'KMP', avg: 'O(n + m)', worst: 'O(n + m)', note: 'determinístico; espaço O(m)' },
      { op: 'Rabin-Karp', avg: 'O(n + m)', worst: 'O(n·m)', note: 'ideal para vários padrões' },
      { op: 'Maior palíndromo (centros)', avg: 'O(n²)', worst: 'O(n²)', note: 'O(1) de espaço; Manacher é O(n)' },
    ] },
    { t: 'callout', tone: 'real', title: 'Mundo real', text: "`String.indexOf` no JDK usa busca ingénua optimizada (SIMD em x86); `grep -F` e antivírus usam Aho-Corasick (generalização de KMP para muitos padrões); detecção de plágio e deduplicação usam hash rolante (Rabin fingerprints)." },
    { t: 'usecase', title: 'Pesquisa de palavras proibidas em mensagens do chat', context: "O chat cliente-estafeta do Pede Aqui recebe milhares de mensagens por minuto e deve sinalizar números de telefone e palavras de uma lista de ~200 termos.", problem: "Correr `indexOf` por termo e por mensagem multiplica o custo pelo tamanho da lista.", solution: "Para poucos termos, `indexOf` chega. Para centenas, construir um autómato Aho-Corasick (KMP generalizado) uma vez e varrer cada mensagem num só passo, O(tamanho da mensagem + nº de ocorrências).", rejected: ["Expressão regular com 200 alternativas: o backtracking pode degenerar em tempo exponencial (ReDoS).", "Rabin-Karp com um hash por termo: bom, mas colisões obrigam a confirmar e o custo cresce com os comprimentos distintos."] },
    { t: 'interview', level: 'Médio', title: 'Implementar strStr (indexOf)', statement: "Devolve o índice da primeira ocorrência de `needle` em `haystack`, ou -1. Pede-se melhor que O(n·m).", steps: [
      { title: 'Linha de base', text: "Ingénuo: para cada início, comparar até falhar. O(n·m); mostra que percebes o problema antes de otimizar." },
      { title: 'Onde está o desperdício', text: "Ao falhar depois de `k` acertos, o ingénuo esquece o que aprendeu. Esses `k` caracteres coincidem com o início do padrão, logo o próximo início candidato é determinado só pelo padrão." },
      { title: 'A tabela', text: "`pi[i]` = maior prefixo que também é sufixo de `p[0..i]`. Constrói-se com o mesmo laço de pesquisa aplicado ao próprio padrão." },
      { title: 'Código', text: "O texto percorre-se uma só vez; `k` recua pela tabela.", ref: 'Strings.kmp' },
      { title: 'Casos de borda', text: "Padrão vazio devolve 0; padrão maior que o texto devolve -1; padrões repetitivos (`aaaa`) são o teste que quebra implementações erradas da tabela." },
    ], complexity: 'O(n + m) tempo, O(m) espaço.', followups: ['E vários padrões ao mesmo tempo? (Aho-Corasick)', 'Todas as ocorrências? (após k == m, fazer k = pi[k-1])'] },
    { t: 'interview', level: 'Médio', title: 'Maior substring palíndroma', statement: "Dada uma string, devolve a maior substring que é palíndroma.", steps: [
      { title: 'Força bruta', text: "Testar todas as O(n²) substrings, cada teste O(n): O(n³). Demasiado." },
      { title: 'Ideia', text: "Um palíndromo cresce simetricamente a partir do centro. Se `s[l] == s[r]`, expande; senão para." },
      { title: 'Centros', text: "`2n-1` centros (n ímpares + n-1 pares). Para cada um, expandir enquanto coincidir." },
      { title: 'Código', text: "Guardar início e comprimento do melhor.", ref: 'Strings.longestPalindrome' },
      { title: 'Alternativa DP', text: "`dp[i][j]` verdadeiro se `s[i]==s[j]` e `dp[i+1][j-1]`; O(n²) tempo e espaço. A expansão tem o mesmo tempo com O(1) de espaço, por isso é preferível." },
    ], complexity: 'O(n²) tempo, O(1) espaço.', followups: ['Como chegar a O(n)? (algoritmo de Manacher)', 'Quantas substrings palíndromas existem? (contar em cada expansão)'] },
    { t: 'interview', level: 'Fácil', title: 'Padrão de substring repetido', statement: "Dada uma string não vazia `s`, devolve `true` se `s` puder ser construída repetindo uma substring mais curta duas ou mais vezes (`abab` sim, `aba` não).", steps: [
      { title: 'Força bruta', text: "Para cada comprimento `p` divisor de `n` (com `p < n`), verificar se `s` é o bloco `s[0..p)` repetido. O(n) por divisor; aceitável, mas há melhor." },
      { title: 'Ligação à tabela de prefixo', text: "A maior borda de `s` tem tamanho `pi[n−1]`. Se uma string tem uma borda de tamanho `L`, então coincide consigo própria deslocada `n − L` posições: `n − L` é um período." },
      { title: 'Condição', text: "`s` é repetição de um bloco se e só se `pi[n−1] > 0` e `n % (n − pi[n−1]) == 0`. Sem a divisibilidade, `aba` (borda `a`, período 2) passaria erradamente." },
      { title: 'Código', text: "A construção da tabela é a do KMP.", code: `boolean repeated(String s) {
    int n = s.length();
    int[] pi = new int[n];
    for (int i = 1, k = 0; i < n; i++) {
        while (k > 0 && s.charAt(i) != s.charAt(k)) k = pi[k - 1];
        if (s.charAt(i) == s.charAt(k)) k++;
        pi[i] = k;
    }
    int p = n - pi[n - 1];               // menor período
    return pi[n - 1] > 0 && n % p == 0;
}` },
      { title: 'Truque alternativo', text: "`(s + s).indexOf(s, 1) < n`: se `s` aparece dentro de `s + s` antes da posição `n`, então `s` é igual a uma rotação não trivial de si própria, o que só acontece se for periódica. Uma linha, mas convém saber explicar porquê." },
    ], complexity: 'O(n) tempo, O(n) espaço.', followups: ['Qual o menor bloco? (`s.substring(0, n − pi[n−1])`)', 'Quantos caracteres faltam acrescentar no fim para a string ficar periódica?'] },
    { t: 'quiz', questions: [
      { q: "Porque é que KMP é O(n + m) e não O(n·m)?", options: ["Usa hashing", "O texto nunca recua; os recuos de k são pagos pelos avanços", "Ordena o padrão", "Usa paralelismo"], answer: 1, why: "Cada carácter do texto avança uma vez; cada recuo em `k` só desfaz avanços anteriores, logo o total é linear." },
      { q: "Qual o risco de Rabin-Karp sem confirmação?", options: ["Overflow garantido", "Falsos positivos por colisão de hash", "Não encontra nada", "Usa muita memória"], answer: 1, why: "Hashes iguais não implicam textos iguais; é preciso comparar a janela." },
      { q: "Quantos centros se testam para o maior palíndromo?", options: ["n", "n/2", "2n-1", "n²"], answer: 2, why: "n centros ímpares (cada carácter) mais n-1 pares (entre caracteres)." },
      { q: "Qual é a tabela de prefixo do padrão `aabaa`?", options: ["[0, 1, 0, 1, 2]", "[0, 0, 0, 1, 2]", "[0, 1, 2, 3, 4]", "[1, 2, 0, 1, 2]"], answer: 0, why: "`aa` tem borda `a` (1); `aab` não tem borda (0); `aaba` tem `a` (1); `aabaa` tem `aa` (2)." },
      { q: "Uma string Java contém apenas um emoji fora do plano básico. Quanto vale `length()`?", options: ["1", "2", "4", "Depende do sistema operativo"], answer: 1, why: "`length()` conta unidades UTF-16; um carácter fora do plano básico é um par substituto, ou seja 2 `char`. `codePointCount` devolveria 1." },
      { q: "No hash rolante, porque se escreve `(h - x + M) % M` em vez de `(h - x) % M`?", options: ["Para evitar overflow", "Porque em Java o `%` de um número negativo é negativo", "Por ser mais rápido", "Para reduzir colisões"], answer: 1, why: "O resto segue o sinal do dividendo; somar `M` (ou usar `Math.floorMod`) mantém o hash em [0, M)." },
    ] },
    { t: 'sources', items: [
      { label: 'Knuth, Morris & Pratt (1977), Fast Pattern Matching in Strings', url: 'https://epubs.siam.org/doi/10.1137/0206024' },
      { label: 'Karp & Rabin (1987), Efficient randomized pattern-matching algorithms', url: 'https://ieeexplore.ieee.org/document/5390135' },
      { label: 'CLRS, Cap. 32 String Matching', url: 'https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/' },
      { label: 'Aho & Corasick (1975), Efficient string matching', url: 'https://dl.acm.org/doi/10.1145/360825.360855' },
      { label: 'JEP 254: Compact Strings', url: 'https://openjdk.org/jeps/254' },
      { label: 'Java SE 25: String (hashCode, codePoints)', url: 'https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/String.html' },
      { label: 'Java SE 25: java.text.Normalizer', url: 'https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/text/Normalizer.html' },
      { label: 'Unicode Standard Annex #15: Normalization Forms', url: 'https://unicode.org/reports/tr15/' },
    ] },
  ],
}
