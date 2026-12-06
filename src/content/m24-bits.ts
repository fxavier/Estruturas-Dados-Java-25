import type { Module } from '../types'
export const m24: Module = {
  id: 'bits', part: 'Parte 2 · Ordenação e pesquisa', title: 'Manipulação de bits', icon: '🧷', minutes: 45,
  summary: 'Operadores, truques com XOR e n&(n-1), contagem de bits e subconjuntos por máscara.',
  blocks: [
    { t: 'p', text: "Operar sobre bits dá-te conjuntos compactos (uma `int` representa 32 booleanos), aritmética sem alocação e truques que transformam laços O(n) em O(1). Em Java: `&`, `|`, `^`, `~`, `<<`, `>>` (com sinal) e `>>>` (sem sinal)." },
    { t: 'list', items: [
      "`x & (x - 1)` apaga o bit a 1 mais baixo; `x & -x` isola-o.",
      "`a ^ a = 0` e `a ^ 0 = a`: XOR é o seu próprio inverso e é comutativo.",
      "Testar o bit `i`: `(x >> i & 1) == 1`; ligar: `x | 1 << i`; desligar: `x & ~(1 << i)`.",
      "Contar bits a 1: `Integer.bitCount(x)` (instrução POPCNT no hardware).",
    ] },
    { t: 'src', ref: 'Bits.basics', title: 'Potência de 2, número único, número em falta, contar bits' },
    { t: 'callout', tone: 'trap', title: 'Precedência dos operadores', text: "`x & 1 == 0` é lido como `x & (1 == 0)` e nem compila. Em Java `==` tem precedência superior a `&`; usa parênteses sempre. E `>>` em negativos preserva o sinal: para hashes e bitsets usa `>>>`." },
    { t: 'h', text: 'Complemento para dois: como o Java representa inteiros' },
    { t: 'p', text: "Um `int` tem 32 bits e um `long` 64, sempre com sinal, em **complemento para dois**: o bit mais alto vale −2³¹ em vez de +2³¹. Daqui saem quase todos os truques e quase todas as surpresas. O simétrico obtém-se com `-x == ~x + 1`; é por isso que `x & -x` isola o bit a 1 mais baixo (tudo acima dele fica invertido, tudo abaixo é zero nos dois)." },
    { t: 'code', title: 'Expressões para experimentar no jshell', code: `int x = 0b1011_0100;     // 180
x & -x                   // 0b0000_0100 = 4      isola o bit a 1 mais baixo
x & (x - 1)              // 0b1011_0000 = 176    apaga-o
-8 >> 1                  // -4                   deslocamento aritmético: replica o sinal
-8 >>> 1                 // 2_147_483_644        deslocamento lógico: entra um zero
1 << 35                  // 8                    em int só contam os 5 bits baixos do deslocamento (35 & 31 = 3)
1L << 35                 // 34_359_738_368       para bits >= 31 usa long
(byte) 0xF0 & 0xFF       // 240                  um byte é promovido a int com sinal; & 0xFF desfaz
Integer.MAX_VALUE + 1    // -2_147_483_648       o overflow dá a volta em silêncio` },
    { t: 'list', items: [
      "**Há mais um negativo do que positivos**: `-Integer.MIN_VALUE == Integer.MIN_VALUE` e `Math.abs(Integer.MIN_VALUE)` é negativo. `Math.abs(hash) % n` pode, por isso, dar um índice negativo; usa `Math.floorMod(hash, n)` ou `(hash & 0x7fffffff) % n`.",
      "**Overflow silencioso**: somas e produtos de `int` dão a volta sem erro. Quando isso é um bug (dinheiro, índices), `Math.addExact` e `Math.multiplyExact` lançam `ArithmeticException`.",
      "**Ponto médio**: `(lo + hi) / 2` transborda com índices grandes; `lo + (hi - lo) / 2` ou `(lo + hi) >>> 1` não (módulo de pesquisa binária).",
      "**`1 << i` com `i ≥ 31`**: o literal `1` é `int`. Para máscaras de 64 bits escreve `1L << i`; esquecer o `L` é o bug mais comum em bitsets feitos à mão.",
      "**Bytes têm sinal**: ao ler dados binários, `b & 0xFF` converte o byte para o intervalo 0..255 antes de o combinar com deslocamentos.",
    ] },
    { t: 'h', text: 'Os utilitários de Integer e Long' },
    { t: 'p', text: "Antes de escrever um ciclo sobre bits, procura em `Integer`/`Long`. A maioria destes métodos é um **intrínseco** do JIT: compila para uma única instrução nos processadores que a têm (POPCNT, LZCNT, TZCNT)." },
    { t: 'list', items: [
      "`bitCount(x)`: número de bits a 1.",
      "`numberOfTrailingZeros(x)`: índice do bit a 1 mais baixo (32 se `x == 0`). Serve para percorrer os elementos de uma máscara.",
      "`numberOfLeadingZeros(x)`: zeros à esquerda; `31 - numberOfLeadingZeros(x)` é ⌊log₂ x⌋ para `x > 0`.",
      "`highestOneBit(x)` / `lowestOneBit(x)`: o valor (não o índice) do bit mais alto / mais baixo.",
      "`rotateLeft`, `rotateRight`, `reverse`, `reverseBytes`: rotações e inversões usadas em funções de hash e conversão de endianness.",
      "`toBinaryString(x)` e literais `0b1010_0101`: para depurar e para escrever máscaras legíveis.",
      "`Integer.toUnsignedLong`, `compareUnsigned`, `divideUnsigned`: Java não tem tipos sem sinal, mas tem as operações.",
    ] },
    { t: 'h', text: 'BitSet e EnumSet por dentro' },
    { t: 'p', text: "Um `BitSet` é um `long[]`: o bit `i` vive na palavra `i >> 6`, na posição `i & 63` (`words[i >> 6] |= 1L << i`; num `long`, o deslocamento usa só os 6 bits baixos). Ocupa 1 **bit** por elemento, contra 1 **byte** por elemento num `boolean[]` em HotSpot. As operações de conjunto (`and`, `or`, `xor`, `andNot`) processam 64 elementos por instrução, e `nextSetBit(i)` salta palavras a zero inteiras. Não é thread-safe." },
    { t: 'p', text: "Um `EnumSet` é a mesma ideia com tipos: para enums até 64 constantes é **um único `long`** (bit = `ordinal()`); acima disso, um `long[]`. `contains` é uma máscara, `addAll` é um OR. É a forma idiomática de ter flags em Java: a mesma eficiência das máscaras à mão, sem constantes mágicas nem erros de precedência. O `EnumMap` usa um array indexado por `ordinal()`." },
    { t: 'h', text: 'Subconjuntos com máscaras' },
    { t: 'p', text: "Um subconjunto de `n ≤ ~20` elementos é uma máscara de `n` bits. Iterar `0 .. 2^n - 1` enumera todos. É a base de DP sobre subconjuntos (ver caixeiro-viajante em DP avançada) e de bitsets para permissões." },
    { t: 'src', ref: 'Bits.subsets', title: 'Todos os subconjuntos por máscara' },
    { t: 'h', text: 'Percorrer bits e submáscaras' },
    { t: 'code', title: 'Dois ciclos que convém saber de cor', code: `// Elementos de uma máscara, do bit mais baixo para o mais alto: O(nº de bits a 1)
for (int m = mask; m != 0; m &= m - 1) {
    int i = Integer.numberOfTrailingZeros(m);
    usar(i);
}

// Todas as submáscaras de mask, por ordem decrescente (inclui mask e 0)
for (int sub = mask; ; sub = (sub - 1) & mask) {
    usar(sub);
    if (sub == 0) break;
}` },
    { t: 'p', text: "No segundo ciclo, `sub − 1` desliga o bit mais baixo de `sub` e liga todos os que estão abaixo; o `& mask` volta a eliminar os que não pertencem ao conjunto. O resultado é a submáscara imediatamente inferior. Somando sobre todas as máscaras de `n` bits, o número total de pares (máscara, submáscara) é **3ⁿ** (cada elemento está fora da máscara, na máscara mas fora da submáscara, ou em ambas), e não 4ⁿ: é o custo das DP que repartem um conjunto em duas partes." },
    { t: 'list', items: [
      "**Operações de conjunto**: união `a | b`, intersecção `a & b`, diferença `a & ~b`, diferença simétrica `a ^ b`, «a contido em b» `(a & b) == a`, tamanho `Integer.bitCount(a)`.",
      "**Conjunto completo de n elementos**: `(1 << n) - 1` (para `n < 31`; com 32 elementos usa `-1` ou passa a `long`).",
      "**Estado de DP**: `dp[máscara][último]` com 2ⁿ·n estados cabe em memória até n ≈ 20 (módulo de DP avançada).",
    ] },
    { t: 'callout', tone: 'tip', title: 'Truques que não vale a pena usar', text: "Trocar duas variáveis com três XOR, ou multiplicar por potências de 2 com `<<` «para ser rápido»: o JIT já faz estas transformações, e o XOR swap até falha se as duas posições forem a mesma (`a[i] ^= a[i]` dá zero). Usa bits quando representam o **problema** (conjuntos, flags, formatos binários), não para micro-optimizar aritmética." },
    { t: 'complexity', rows: [
      { op: 'Operação sobre um bit', avg: 'O(1)', worst: 'O(1)', note: 'uma instrução' },
      { op: 'XOR de n elementos', avg: 'O(n)', worst: 'O(n)', note: 'O(1) de espaço' },
      { op: 'countBits(n)', avg: 'O(n)', worst: 'O(n)', note: 'DP: bits[i] = bits[i>>1] + (i&1)' },
      { op: 'Subconjuntos', avg: 'O(n·2ⁿ)', worst: 'O(n·2ⁿ)', note: 'n ≤ 20 na prática' },
    ] },
    { t: 'callout', tone: 'real', title: 'Mundo real', text: "Permissões Unix (rwx em 3 bits), flags de configuração, `EnumSet` (um `long` por baixo), `BitSet`, Bloom filters e HyperLogLog (módulos anteriores), máscaras de sub-rede IPv4, e protocolos binários compactos." },
    { t: 'usecase', title: 'Permissões de funcionário no backoffice', context: "O backoffice tem 12 permissões (ver pedidos, reembolsar, editar menu, ...). Cada utilizador tem um subconjunto.", problem: "Guardar uma lista de strings por utilizador custa memória e verificação O(k).", solution: "Guardar uma `short`/`int` por utilizador (um bit por permissão). Verificar `(perm & REEMBOLSAR) != 0` é O(1); combinar papéis é `|`; remover é `& ~`. Em Java usar `EnumSet<Permissao>`, que faz isto por baixo com tipagem.", rejected: ["`List<String>` por utilizador: mais memória, verificação linear e erros de grafia.", "Coluna booleana por permissão: cada nova permissão exige migração de esquema."] },
    { t: 'interview', level: 'Fácil', title: 'Número único (XOR)', statement: "Todos os elementos aparecem duas vezes excepto um. Encontra-o em O(n) tempo e O(1) espaço.", steps: [
      { title: 'Óbvio', text: "`HashMap` de contagens: O(n) tempo mas O(n) espaço. O enunciado proíbe." },
      { title: 'Propriedade', text: "XOR é comutativo e `a ^ a = 0`. Logo os pares cancelam-se em qualquer ordem e sobra o único." },
      { title: 'Código', text: "Um acumulador.", ref: 'Bits.basics' },
      { title: 'Variante', text: "Se todos aparecem 3 vezes menos um, XOR não serve; conta-se cada bit módulo 3." },
    ], complexity: 'O(n) tempo, O(1) espaço.', followups: ['Dois números únicos? (XOR total, isolar um bit diferente e separar em dois grupos)', 'Número em falta de 0..n? (XOR de índices e valores)'] },
    { t: 'interview', level: 'Fácil', title: 'Potência de dois', statement: "Verifica se um `int` é potência de 2 sem laços.", steps: [
      { title: 'Observação', text: "Uma potência de 2 tem exactamente um bit a 1." },
      { title: 'Truque', text: "`n & (n-1)` apaga o bit mais baixo; se o resultado é 0, só havia um bit." },
      { title: 'Borda', text: "`n > 0`: o zero daria `0 & -1 = 0` e passaria erradamente; os negativos também têm de ser excluídos.", ref: 'Bits.basics' },
    ], complexity: 'O(1).', followups: ['Contar bits a 1 em O(nº de bits a 1)? (repetir n &= n-1)', 'Próxima potência de 2 ≥ n? (`Integer.highestOneBit`)'] },
    { t: 'interview', level: 'Médio', title: 'Dois números únicos', statement: "Todos os elementos de `int[] a` aparecem duas vezes, excepto **dois** valores distintos que aparecem uma vez. Encontra-os em O(n) tempo e O(1) espaço.", steps: [
      { title: 'O que o XOR total dá', text: "Os pares cancelam-se e sobra `x ^ y`. Não é nenhum dos dois, mas diz **em que bits diferem**: cada bit a 1 em `x ^ y` é uma posição onde um tem 1 e o outro 0." },
      { title: 'Separar em dois grupos', text: "Escolhe um desses bits (o mais baixo: `xor & -xor`). Divide o array em «tem este bit» e «não tem». `x` e `y` ficam em grupos diferentes, e cada valor repetido cai com o seu par no mesmo grupo." },
      { title: 'Reduzir ao problema anterior', text: "Dentro de cada grupo todos aparecem duas vezes menos um: o XOR do grupo é o número único desse grupo. O segundo sai de graça: `xor ^ x`." },
      { title: 'Código', text: "Duas passagens, três variáveis.", code: `int[] twoSingles(int[] a) {
    int xor = 0;
    for (int v : a) xor ^= v;            // xor = x ^ y, diferente de 0 porque x != y
    int bit = xor & -xor;                // um bit em que x e y diferem
    int x = 0;
    for (int v : a) if ((v & bit) != 0) x ^= v;
    return new int[] { x, xor ^ x };
}` },
      { title: 'Casos de borda', text: "Valores negativos e `Integer.MIN_VALUE` funcionam: `xor & -xor` continua a devolver um único bit (para `MIN_VALUE` é o próprio bit de sinal). Repara nos parênteses em `(v & bit) != 0`." },
    ], complexity: 'O(n) tempo, O(1) espaço.', followups: ['E se todos aparecerem três vezes menos um? (contar cada bit módulo 3)', 'Porque não somar em vez de XOR? (a soma transborda e não separa os dois valores)'] },
    { t: 'quiz', questions: [
      { q: "O que faz `x & (x - 1)`?", options: ["Inverte todos os bits", "Apaga o bit a 1 mais baixo", "Isola o bit mais alto", "Troca sinal"], answer: 1, why: "Subtrair 1 inverte o bit mais baixo a 1 e os zeros à direita; o AND zera esse bit." },
      { q: "Para que serve `>>>` em Java?", options: ["Deslocamento sem sinal", "Rotação", "Divisão inteira", "Comparação"], answer: 0, why: "`>>` replica o bit de sinal; `>>>` preenche com zeros." },
      { q: "Quanto vale `1 << 32` em Java (com `1` do tipo `int`)?", options: ["0", "1", "4 294 967 296", "Lança excepção"], answer: 1, why: "Para `int`, só os 5 bits baixos do deslocamento contam: 32 & 31 = 0, logo o valor não se desloca. Para obter 2³² é preciso `1L << 32`." },
      { q: "Qual o resultado de `Math.abs(Integer.MIN_VALUE)`?", options: ["2 147 483 648", "2 147 483 647", "`Integer.MIN_VALUE` (negativo)", "Lança `ArithmeticException`"], answer: 2, why: "+2³¹ não é representável em `int`; a negação dá a volta ao próprio valor. `Math.absExact` é a variante que lança excepção." },
      { q: "Porque é que um `EnumSet` de um enum com 12 constantes é tão eficiente?", options: ["Usa um `HashSet` optimizado", "É um único `long` em que cada bit corresponde ao `ordinal()` de uma constante", "Guarda as constantes ordenadas num array", "É imutável"], answer: 1, why: "Até 64 constantes, pertença, união e intersecção são operações de bits sobre um `long`." },
    ] },
    { t: 'sources', items: [
      { label: 'Java Language Specification, Cap. 15.19 Shift Operators', url: 'https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.19' },
      { label: 'Warren, Hacker\'s Delight (2.ª ed.)', url: 'https://www.informit.com/store/hackers-delight-9780321842688' },
      { label: 'Java SE 25: BitSet', url: 'https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/BitSet.html' },
      { label: 'Java SE 25: EnumSet', url: 'https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/EnumSet.html' },
      { label: 'Java Language Specification, 4.2 Primitive Types and Values', url: 'https://docs.oracle.com/javase/specs/jls/se25/html/jls-4.html#jls-4.2' },
      { label: 'Stanford Bit Twiddling Hacks', url: 'https://graphics.stanford.edu/~seander/bithacks.html' },
      { label: 'JDK: Integer.bitCount', url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Integer.html#bitCount(int)' },
    ] },
  ],
}
