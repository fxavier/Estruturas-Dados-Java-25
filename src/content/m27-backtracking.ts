import type { Module } from '../types'
export const m27: Module = {
  id: 'backtracking', part: 'Parte 6 · Paradigmas e entrevista', title: 'Backtracking: poda e espaço de pesquisa', icon: '🌿', minutes: 50,
  summary: 'Escolher, explorar, desfazer; podar cedo. N rainhas e combinações que somam um alvo.',
  blocks: [
    { t: 'p', text: "Backtracking é uma DFS sobre o espaço de decisões: **escolher → explorar → desfazer**. O custo é exponencial no pior caso; o que o torna utilizável é a **poda**: abandonar um ramo assim que se sabe que não conduz a solução válida." },
    { t: 'list', items: [
      "**Estado parcial** que se passa pela recursão (e se restaura ao voltar).",
      "**Teste de validade** antes de descer (poda), não só no fim.",
      "**Ordem** das decisões: a mais restrita primeiro corta mais cedo.",
      "**Evitar duplicados**: um índice de início impede permutações do mesmo conjunto.",
    ] },
    { t: 'h', text: 'N rainhas' },
    { t: 'p', text: "Uma rainha por linha; só decidimos a coluna. Colunas e as duas diagonais (`row+col` e `row-col`) guardam-se em vectores de booleanos: verificar ataque é O(1)." },
    { t: 'src', ref: 'Backtracking.nQueens', title: 'Contar soluções de N rainhas' },
    { t: 'h', text: 'Combinações que somam um alvo' },
    { t: 'src', ref: 'Backtracking.combinationSum', title: 'Combination Sum com repetição' },
    { t: 'callout', tone: 'trap', title: 'Copiar ao guardar, remover ao voltar', text: "`out.add(new ArrayList<>(cur))`: sem a cópia, todas as soluções apontam para a mesma lista que depois fica vazia. E o `remove(size-1)` tem de existir em todos os caminhos de retorno." },
    { t: 'callout', tone: 'tip', title: 'Backtracking ou DP?', text: "Se só queres **contar** ou saber se **existe**, e o estado é pequeno, DP é polinomial. Se tens de **listar** as soluções, o tamanho da saída já é exponencial e backtracking é a ferramenta." },
    { t: 'complexity', rows: [
      { op: 'N rainhas', avg: '~O(n!) podado', worst: 'O(n!)', note: 'a poda reduz muito; n=8 tem 92 soluções' },
      { op: 'Combination Sum', avg: 'O(2^(T/min))', worst: 'exponencial', note: 'T = alvo; ordenar corta cedo' },
      { op: 'Subconjuntos', avg: 'O(n·2ⁿ)', worst: 'O(n·2ⁿ)', note: 'saída exponencial' },
    ] },
    { t: 'h', text: 'O molde e as três árvores de decisão' },
    { t: 'p', text: "Quase todos os exercícios de backtracking são o mesmo molde com uma de três formas de árvore. Identificar a forma antes de escrever poupa a maior parte dos erros." },
    { t: 'code', title: 'Molde geral', code: `void dfs(Estado estado, List<Escolha> caminho) {
    if (completo(estado)) { registar(new ArrayList<>(caminho)); return; }
    for (Escolha e : candidatos(estado)) {
        if (!valido(estado, e)) continue;   // poda ANTES de descer
        aplicar(estado, e);                 // escolher
        caminho.add(e);
        dfs(estado, caminho);               // explorar
        caminho.removeLast();               // desfazer (Java 21+), na ordem inversa
        reverter(estado, e);
    }
}` },
    { t: 'list', items: [
      "**Subconjuntos** (cada elemento entra ou não): 2ⁿ folhas. Implementa-se com um índice de início; cada nó da árvore já é um subconjunto válido.",
      "**Combinações** de tamanho k ou com soma alvo: a mesma árvore, registando só os nós que cumprem a condição. O índice de início impõe uma ordem e elimina permutações do mesmo conjunto. Recursão com `i + 1` (cada elemento uma vez) ou `i` (com repetição, como no `combinationSum`).",
      "**Permutações** (a ordem conta): n! folhas. Não há índice de início; um `boolean[] used` diz o que ainda está disponível.",
      "**Entrada com valores repetidos**: ordenar e saltar iguais **ao mesmo nível**: `if (i > start && c[i] == c[i - 1]) continue`. Em permutações: `if (i > 0 && c[i] == c[i - 1] && !used[i - 1]) continue`.",
    ] },
    { t: 'h', text: 'Tipos de poda' },
    { t: 'list', items: [
      "**Viabilidade**: o estado parcial já viola uma restrição (duas rainhas atacam-se, a soma passou do alvo). É a poda mínima.",
      "**Limite** (*branch and bound*): em optimização, se uma estimativa optimista do ramo não bate a melhor solução já encontrada, abandona. Quanto mais cedo encontras uma boa solução, mais podas; por isso compensa explorar primeiro os ramos promissores.",
      "**Ordem das variáveis**: decidir primeiro a variável com **menos valores possíveis** (heurística MRV dos resolvedores de restrições). No Sudoku, preencher primeiro a casa com menos candidatos reduz a árvore em ordens de grandeza face a percorrer por ordem.",
      "**Simetria**: se duas escolhas levam a subárvores espelhadas, explora uma e multiplica. Nas N rainhas, metade das colunas da primeira linha.",
      "**Memoização**: se o mesmo estado parcial é alcançado por caminhos diferentes e só interessa contar ou decidir, guardar o resultado transforma o backtracking em DP top-down (é o caso de `wordBreak` no módulo de DP avançada).",
    ] },
    { t: 'h', text: 'N rainhas com máscaras de bits' },
    { t: 'p', text: "Os três vectores de booleanos cabem em três inteiros. As colunas livres de uma linha saem de uma única expressão e itera-se só sobre elas, em vez de testar as `n` colunas. Ao descer uma linha, as diagonais deslocam-se um bit para cada lado. Liga ao módulo de bits: `x & -x` isola o bit mais baixo e `x & (x - 1)` remove-o." },
    { t: 'code', title: 'Contar soluções com bitmasks (chamar solve(n, 0, 0, 0))', code: `int solve(int n, int cols, int d1, int d2) {
    int full = (1 << n) - 1;
    if (cols == full) return 1;                         // todas as colunas ocupadas: n rainhas colocadas
    int count = 0;
    for (int free = full & ~(cols | d1 | d2); free != 0; free &= free - 1) {
        int bit = free & -free;                         // coluna livre mais baixa
        count += solve(n, cols | bit, (d1 | bit) << 1, (d2 | bit) >>> 1);
    }
    return count;
}` },
    { t: 'p', text: "Aqui não há passo «desfazer»: o estado é passado **por valor** (inteiros), cada chamada tem a sua cópia. É uma boa regra geral: estado imutável ou copiado dispensa o desfazer, à custa de cópias; estado partilhado e mutável exige desfazer com disciplina." },
    { t: 'h', text: 'Custo real e armadilhas em Java' },
    { t: 'list', items: [
      "**Profundidade**: a recursão tem a profundidade do número de decisões, normalmente pequena (n rainhas → n frames). O risco de `StackOverflowError` aparece em grelhas grandes (flood fill recursivo), não em N rainhas.",
      "**Alocação**: `new ArrayList<>(cur)` por solução é inevitável; alocar listas novas em **cada nó** não é. Reutiliza uma lista de trabalho e copia só ao registar.",
      "**Remover de uma lista de inteiros**: `cur.remove(cur.size() - 1)` remove por índice; `cur.remove(Integer.valueOf(x))` remove por valor. Confundir os dois compila e dá resultados errados. Em Java 21+, `cur.removeLast()` evita a ambiguidade.",
      "**Tamanho da saída**: listar todos os subconjuntos de 30 elementos são 2³⁰ listas. Antes de codificar, estima o número de soluções; se não cabe, a pergunta certa é contar (DP) ou gerar em *stream* sem guardar.",
    ] },
    { t: 'callout', tone: 'trap', title: 'Regex com retrocesso catastrófico', text: "O motor de `java.util.regex` faz backtracking. Um padrão como `(a+)+b` aplicado a uma sequência longa de `a` sem `b` no fim tenta um número exponencial de partições antes de falhar. Com padrões ou entradas vindas de utilizadores isto é um vector de negação de serviço (ReDoS). Evita quantificadores aninhados, usa quantificadores possessivos (`a++`) ou grupos atómicos, e limita o tamanho da entrada." },
    { t: 'callout', tone: 'real', title: 'Mundo real', text: "Sudoku e resolvedores de restrições (SAT/CSP com backtracking e propagação), geração de horários, motores de expressões regulares com retrocesso, validação de configurações combinatórias." },
    { t: 'usecase', title: 'Gerar combinações de produtos para um combo', context: "O Pede Aqui quer sugerir combos cujo preço total é exactamente 500 MT (promoção «tudo a 500») a partir dos preços do menu.", problem: "Listar todas as combinações (com repetição) que somam o alvo.", solution: "Ordenar os preços e fazer combination sum: o índice de início evita ordens repetidas e `c[i] <= left` pára cedo. Limitar a profundidade (por exemplo, 4 itens) para o resultado ser legível.", rejected: ["Gerar todos os subconjuntos e filtrar: 2ⁿ mesmo quando quase todos excedem o alvo.", "DP: diz se existe e quantas, mas não lista as combinações."] },
    { t: 'interview', level: 'Difícil', title: 'N rainhas', statement: "Quantas formas há de colocar N rainhas num tabuleiro N×N sem se atacarem?", steps: [
      { title: 'Reduzir o espaço', text: "Não escolher casas (N² por rainha): como cada linha tem exactamente uma rainha, escolher só a coluna por linha." },
      { title: 'Ataques em O(1)', text: "Mesma coluna: `col[c]`. Diagonal `/`: `row + c` é constante. Diagonal `\\`: `row - c` é constante (somar `n` para índice não negativo)." },
      { title: 'Estrutura', text: "Para cada coluna livre: marcar, recursão na linha seguinte, desmarcar." },
      { title: 'Código', text: "O contador acumula as soluções dos ramos.", ref: 'Backtracking.nQueens' },
      { title: 'Validação', text: "N=4 → 2 soluções; N=8 → 92 (verificado em teste)." },
    ], complexity: 'Exponencial; a poda torna N≈12 a 14 praticável.', followups: ['Uma só solução? (parar ao primeiro sucesso)', 'Simetrias? (explorar só metade da primeira linha e duplicar)'] },
    { t: 'interview', level: 'Médio', title: 'Combination Sum', statement: "Dados candidatos distintos e um alvo, lista todas as combinações (cada candidato usável várias vezes) que somam o alvo.", steps: [
      { title: 'Árvore de decisões', text: "Em cada nível escolhes um candidato; a soma restante desce." },
      { title: 'Duplicados', text: "`[2,3]` e `[3,2]` seriam a mesma combinação. Fixar uma ordem: só se escolhem candidatos de índice ≥ ao último." },
      { title: 'Repetição', text: "Recursão com `i` (não `i+1`) permite reutilizar o mesmo candidato." },
      { title: 'Poda', text: "Com candidatos ordenados, se `c[i] > left`, todos os seguintes também: parar o laço." },
      { title: 'Código', text: "Copiar ao registar, remover ao voltar.", ref: 'Backtracking.combinationSum' },
    ], complexity: 'Exponencial no alvo; cada solução custa O(k) a copiar.', followups: ['Cada candidato uma só vez e entrada com duplicados? (saltar iguais ao mesmo nível)', 'Só o número de combinações? (DP de moedas)'] },
    { t: 'interview', level: 'Médio', title: 'Subconjuntos sem repetidos (entrada com duplicados)', statement: "Dado um vector que pode ter valores repetidos, lista todos os subconjuntos distintos. Para `[1, 2, 2]`: `[]`, `[1]`, `[2]`, `[1,2]`, `[2,2]`, `[1,2,2]`.", steps: [
      { title: 'Versão sem duplicados', text: "Árvore de subconjuntos com índice de início: cada nó regista a lista actual e tenta acrescentar cada elemento de índice ≥ `start`." },
      { title: 'De onde vêm os repetidos', text: "Com `[1, 2, 2]`, escolher o primeiro `2` ou o segundo `2` **na mesma posição** da lista gera a mesma subárvore duas vezes." },
      { title: 'Regra', text: "Ordenar para que os iguais fiquem adjacentes. Ao mesmo nível (mesmo `start`), usar um valor só na primeira vez que aparece: `i > start && c[i] == c[i - 1]` salta. Em níveis diferentes pode repetir, e é assim que `[2, 2]` aparece." },
      { title: 'Código', text: "Guardar num `Set<List<Integer>>` também funcionaria, mas gera o trabalho repetido e só depois o deita fora.", code: `List<List<Integer>> subsetsWithDup(int[] a) {
    int[] c = a.clone();
    Arrays.sort(c);                                   // iguais ficam adjacentes
    List<List<Integer>> out = new ArrayList<>();
    dfs(c, 0, new ArrayList<>(), out);
    return out;
}
void dfs(int[] c, int start, List<Integer> cur, List<List<Integer>> out) {
    out.add(new ArrayList<>(cur));                    // cada nó da árvore é um subconjunto
    for (int i = start; i < c.length; i++) {
        if (i > start && c[i] == c[i - 1]) continue;  // mesmo valor ao mesmo nível: ramo repetido
        cur.add(c[i]);
        dfs(c, i + 1, cur, out);
        cur.remove(cur.size() - 1);
    }
}` },
    ], complexity: 'O(n·2ⁿ) no pior caso (todos distintos); a saída domina.', followups: ['E permutações com duplicados? (ordenar; saltar se igual ao anterior e o anterior não está em uso)', 'Sem recursão? (iterar máscaras de 0 a 2ⁿ−1; com duplicados é preciso deduplicar)'] },
    { t: 'quiz', questions: [
      { q: "O que distingue backtracking de força bruta?", options: ["Usa recursão", "Poda ramos inválidos cedo", "Usa hash", "É sempre polinomial"], answer: 1, why: "Ambos são exponenciais no pior caso, mas a poda evita explorar a maior parte do espaço." },
      { q: "Porque se copia a lista ao guardar uma solução?", options: ["Por estilo", "Porque a lista de trabalho é alterada depois ao desfazer", "Para ordenar", "Para evitar overflow"], answer: 1, why: "Sem a cópia, todas as soluções referenciam a mesma lista mutável." },
      { q: "Num problema de combinações, para que serve o índice de início?", options: ["Para acelerar a ordenação", "Para impor uma ordem nas escolhas e não gerar permutações do mesmo conjunto", "Para limitar a profundidade", "Para permitir repetição"], answer: 1, why: "Só escolher índices ≥ ao último garante que cada conjunto é gerado numa única ordem." },
      { q: "Na versão com bitmasks das N rainhas, porque não há passo de desfazer?", options: ["Porque não há poda", "Porque o estado são inteiros passados por valor: cada chamada tem a sua cópia", "Porque o Java desfaz automaticamente", "Porque só há uma solução"], answer: 1, why: "Desfazer só é necessário quando o estado é mutável e partilhado entre os níveis da recursão." },
    ] },
    { t: 'sources', items: [
      { label: 'Java SE API: java.util.regex.Pattern (quantificadores possessivos)', url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/regex/Pattern.html' },
      { label: 'OWASP: Regular expression Denial of Service (ReDoS)', url: 'https://owasp.org/www-community/attacks/Regular_expression_Denial_of_Service_-_ReDoS' },
      { label: 'Knuth, TAOCP Vol. 4B, Backtrack programming', url: 'https://www-cs-faculty.stanford.edu/~knuth/taocp.html' },
      { label: 'Wirth, Algorithms + Data Structures = Programs (N rainhas)', url: 'https://www.pearson.com/en-us/subject-catalog/p/algorithms-data-structures-programs/P200000003277' },
      { label: 'Sedgewick & Wayne, Algorithms 4th ed.', url: 'https://algs4.cs.princeton.edu/home/' },
      { label: 'OEIS A000170: soluções de N rainhas', url: 'https://oeis.org/A000170' },
    ] },
  ],
}
