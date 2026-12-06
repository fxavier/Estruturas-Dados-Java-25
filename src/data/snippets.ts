// GERADO por scripts/gerar-snippets.mjs — não editar.
export const snippets: Record<string, { file: string; code: string }> = {
 "AdvancedDp.rob": {
  "file": "eda/AdvancedDp.java",
  "code": "/** Não escolher elementos adjacentes (house robber): só preciso dos dois estados anteriores. O(n), O(1). */\npublic static int rob(int[] a) {\n    int take = 0, skip = 0;\n    for (int x : a) {\n        int newTake = skip + x;                                // levar x: o anterior não pode ter sido levado\n        skip = Math.max(skip, take);\n        take = newTake;\n    }\n    return Math.max(take, skip);\n}"
 },
 "AdvancedDp.uniquePaths": {
  "file": "eda/AdvancedDp.java",
  "code": "/** Caminhos numa grelha com obstáculos (1 = bloqueado), movendo só para a direita/baixo. */\npublic static long uniquePaths(int[][] g) {\n    int cols = g[0].length;\n    long[] dp = new long[cols];\n    dp[0] = g[0][0] == 1 ? 0 : 1;\n    for (int[] row : g)\n        for (int c = 0; c < cols; c++) {\n            if (row[c] == 1) dp[c] = 0;\n            else if (c > 0) dp[c] += dp[c - 1];                // dp[c] (cima) + dp[c-1] (esquerda)\n        }\n    return dp[cols - 1];\n}"
 },
 "AdvancedDp.canPartition": {
  "file": "eda/AdvancedDp.java",
  "code": "/** Partir em dois subconjuntos de soma igual = subset-sum até total/2. */\npublic static boolean canPartition(int[] a) {\n    int total = Arrays.stream(a).sum();\n    if ((total & 1) == 1) return false;\n    boolean[] dp = new boolean[total / 2 + 1];\n    dp[0] = true;\n    for (int x : a)\n        for (int s = dp.length - 1; s >= x; s--) dp[s] |= dp[s - x];   // de trás para a frente: 0/1\n    return dp[total / 2];\n}"
 },
 "AdvancedDp.wordBreak": {
  "file": "eda/AdvancedDp.java",
  "code": "/** dp[i] = o prefixo de tamanho i pode ser segmentado em palavras do dicionário. */\npublic static boolean wordBreak(String s, List<String> dict) {\n    Set<String> words = new HashSet<>(dict);\n    boolean[] dp = new boolean[s.length() + 1];\n    dp[0] = true;\n    for (int i = 1; i <= s.length(); i++)\n        for (int j = 0; j < i; j++)\n            if (dp[j] && words.contains(s.substring(j, i))) { dp[i] = true; break; }\n    return dp[s.length()];\n}"
 },
 "AdvancedDp.tsp": {
  "file": "eda/AdvancedDp.java",
  "code": "/** Caixeiro-viajante exacto (Held-Karp): dp[máscara][último]. O(2^n · n²), n <= ~20. */\npublic static int tsp(int[][] d) {\n    int n = d.length, FULL = 1 << n, INF = Integer.MAX_VALUE / 2;\n    int[][] dp = new int[FULL][n];\n    for (int[] r : dp) Arrays.fill(r, INF);\n    dp[1][0] = 0;                                              // começa na cidade 0 com {0} visitado\n    for (int mask = 1; mask < FULL; mask++)\n        for (int last = 0; last < n; last++) {\n            if (dp[mask][last] >= INF || (mask >> last & 1) == 0) continue;\n            for (int nxt = 0; nxt < n; nxt++) {\n                if ((mask >> nxt & 1) == 1) continue;\n                int nm = mask | 1 << nxt;\n                dp[nm][nxt] = Math.min(dp[nm][nxt], dp[mask][last] + d[last][nxt]);\n            }\n        }\n    int best = INF;\n    for (int last = 1; last < n; last++) best = Math.min(best, dp[FULL - 1][last] + d[last][0]);\n    return n == 1 ? 0 : best;\n}"
 },
 "AdvancedGraphs.bellmanFord": {
  "file": "eda/AdvancedGraphs.java",
  "code": "/** Bellman-Ford: pesos negativos permitidos. Devolve null se houver ciclo negativo alcançável. O(V·E). */\npublic static long[] bellmanFord(int n, int[][] edges, int src) {\n    final long INF = Long.MAX_VALUE / 4;\n    long[] dist = new long[n];\n    Arrays.fill(dist, INF);\n    dist[src] = 0;\n    for (int round = 0; round < n - 1; round++) {\n        boolean changed = false;\n        for (int[] e : edges)\n            if (dist[e[0]] < INF && dist[e[0]] + e[2] < dist[e[1]]) { dist[e[1]] = dist[e[0]] + e[2]; changed = true; }\n        if (!changed) break;                                  // convergiu cedo\n    }\n    for (int[] e : edges)                                     // n-ésima ronda: ainda melhora => ciclo negativo\n        if (dist[e[0]] < INF && dist[e[0]] + e[2] < dist[e[1]]) return null;\n    return dist;\n}"
 },
 "AdvancedGraphs.prim": {
  "file": "eda/AdvancedGraphs.java",
  "code": "/** Prim: MST crescendo a partir do nó 0 com PriorityQueue. -1 se o grafo não for ligado. */\npublic static long prim(List<List<Graphs.Edge>> g) {\n    int n = g.size(), taken = 0;\n    boolean[] in = new boolean[n];\n    PriorityQueue<int[]> pq = new PriorityQueue<>(Comparator.comparingInt(x -> x[0]));\n    pq.add(new int[]{0, 0});\n    long total = 0;\n    while (!pq.isEmpty() && taken < n) {\n        int[] cur = pq.poll();\n        if (in[cur[1]]) continue;                             // entrada obsoleta\n        in[cur[1]] = true; taken++; total += cur[0];\n        for (Graphs.Edge e : g.get(cur[1])) if (!in[e.to()]) pq.add(new int[]{e.w(), e.to()});\n    }\n    return taken == n ? total : -1;\n}"
 },
 "AdvancedGraphs.scc": {
  "file": "eda/AdvancedGraphs.java",
  "code": "/** Componentes fortemente ligadas (Tarjan). Devolve comp[v]. Recursivo: para grafos muito profundos usar versão iterativa. */\npublic static int[] scc(List<List<Integer>> g) {\n    int n = g.size();\n    int[] comp = new int[n], low = new int[n], idx = new int[n];\n    Arrays.fill(idx, -1); Arrays.fill(comp, -1);\n    Deque<Integer> st = new ArrayDeque<>();\n    boolean[] on = new boolean[n];\n    int[] counter = {0, 0};                                   // {próximo índice, próximo id de componente}\n    for (int v = 0; v < n; v++) if (idx[v] < 0) tarjan(v, g, idx, low, comp, st, on, counter);\n    return comp;\n}\nprivate static void tarjan(int v, List<List<Integer>> g, int[] idx, int[] low, int[] comp, Deque<Integer> st, boolean[] on, int[] c) {\n    idx[v] = low[v] = c[0]++;\n    st.push(v); on[v] = true;\n    for (int w : g.get(v)) {\n        if (idx[w] < 0) { tarjan(w, g, idx, low, comp, st, on, c); low[v] = Math.min(low[v], low[w]); }\n        else if (on[w]) low[v] = Math.min(low[v], idx[w]);    // aresta para trás dentro da pilha\n    }\n    if (low[v] == idx[v]) {                                   // v é raiz de uma componente\n        int w;\n        do { w = st.pop(); on[w] = false; comp[w] = c[1]; } while (w != v);\n        c[1]++;\n    }\n}"
 },
 "AvlTree.rotate": {
  "file": "eda/AvlTree.java",
  "code": "private static Node rotateRight(Node y) {\n    Node x = y.left;\n    y.left = x.right;   // a subárvore do meio muda de pai\n    x.right = y;\n    update(y); update(x);  // primeiro o nó que desceu, depois o que subiu\n    return x;\n}\nprivate static Node rotateLeft(Node x) {\n    Node y = x.right;\n    x.right = y.left;\n    y.left = x;\n    update(x); update(y);\n    return y;\n}"
 },
 "AvlTree.insert": {
  "file": "eda/AvlTree.java",
  "code": "public void insert(int key) { root = insert(root, key); }\n\nprivate Node insert(Node n, int key) {\n    if (n == null) return new Node(key);\n    if (key < n.key) n.left = insert(n.left, key);\n    else if (key > n.key) n.right = insert(n.right, key);\n    else return n;                                   // sem duplicados\n    update(n);\n    int b = balance(n);\n    if (b > 1) {                                     // pesado à esquerda\n        if (balance(n.left) < 0) n.left = rotateLeft(n.left);   // caso esquerda-direita\n        return rotateRight(n);\n    }\n    if (b < -1) {                                    // pesado à direita\n        if (balance(n.right) > 0) n.right = rotateRight(n.right); // caso direita-esquerda\n        return rotateLeft(n);\n    }\n    return n;\n}"
 },
 "Backtracking.nQueens": {
  "file": "eda/Backtracking.java",
  "code": "/** Nº de soluções das N rainhas. Colunas e diagonais em arrays de booleanos: poda O(1). */\npublic static int nQueens(int n) { return place(0, n, new boolean[n], new boolean[2 * n], new boolean[2 * n]); }\nprivate static int place(int row, int n, boolean[] col, boolean[] d1, boolean[] d2) {\n    if (row == n) return 1;\n    int count = 0;\n    for (int c = 0; c < n; c++) {\n        if (col[c] || d1[row + c] || d2[row - c + n]) continue; // ataque: podar este ramo\n        col[c] = d1[row + c] = d2[row - c + n] = true;          // escolher\n        count += place(row + 1, n, col, d1, d2);                // explorar\n        col[c] = d1[row + c] = d2[row - c + n] = false;         // desfazer\n    }\n    return count;\n}"
 },
 "Backtracking.combinationSum": {
  "file": "eda/Backtracking.java",
  "code": "/** Combinações (com repetição) que somam alvo. Ordenar permite parar cedo; índice evita permutações repetidas. */\npublic static List<List<Integer>> combinationSum(int[] cand, int target) {\n    int[] c = cand.clone();\n    java.util.Arrays.sort(c);\n    List<List<Integer>> out = new ArrayList<>();\n    dfs(c, 0, target, new ArrayList<>(), out);\n    return out;\n}\nprivate static void dfs(int[] c, int start, int left, List<Integer> cur, List<List<Integer>> out) {\n    if (left == 0) { out.add(new ArrayList<>(cur)); return; }\n    for (int i = start; i < c.length && c[i] <= left; i++) {   // c[i] > left: todos os seguintes também (ordenado)\n        cur.add(c[i]);\n        dfs(c, i, left - c[i], cur, out);                      // i (não i+1): pode repetir o mesmo valor\n        cur.remove(cur.size() - 1);\n    }\n}"
 },
 "Bits.basics": {
  "file": "eda/Bits.java",
  "code": "public static boolean isPowerOfTwo(int n) { return n > 0 && (n & (n - 1)) == 0; } // n&(n-1) apaga o bit mais baixo a 1\n\n/** Todos os elementos aparecem 2 vezes menos um: XOR cancela os pares (a^a=0, a^0=a). */\npublic static int singleNumber(int[] a) {\n    int x = 0;\n    for (int v : a) x ^= v;\n    return x;\n}\n/** Número em falta em 0..n: XOR de índices e valores. Evita overflow da soma. */\npublic static int missingNumber(int[] a) {\n    int x = a.length;\n    for (int i = 0; i < a.length; i++) x ^= i ^ a[i];\n    return x;\n}\n/** bits[i] = nº de bits a 1 em i, por DP: bits[i] = bits[i >> 1] + (i & 1). */\npublic static int[] countBits(int n) {\n    int[] bits = new int[n + 1];\n    for (int i = 1; i <= n; i++) bits[i] = bits[i >> 1] + (i & 1);\n    return bits;\n}"
 },
 "Bits.subsets": {
  "file": "eda/Bits.java",
  "code": "/** Todos os subconjuntos por máscara: cada máscara de 0 a 2^n-1 é um subconjunto. n <= 20 na prática. */\npublic static List<List<Integer>> subsets(int[] a) {\n    List<List<Integer>> out = new ArrayList<>();\n    for (int mask = 0; mask < (1 << a.length); mask++) {\n        List<Integer> s = new ArrayList<>();\n        for (int i = 0; i < a.length; i++) if ((mask >> i & 1) == 1) s.add(a[i]);\n        out.add(s);\n    }\n    return out;\n}"
 },
 "BloomFilter.core": {
  "file": "eda/BloomFilter.java",
  "code": "public void add(String s) {\n    byte[] d = s.getBytes(StandardCharsets.UTF_8);\n    int h1 = fnv(d, 0x811c9dc5), h2 = fnv(d, 0x01000193) | 1;   // h2 ímpar\n    for (int i = 0; i < k; i++) bits.set(Math.floorMod(h1 + i * h2, m)); // double hashing (Kirsch–Mitzenmacher)\n}\npublic boolean mightContain(String s) {\n    byte[] d = s.getBytes(StandardCharsets.UTF_8);\n    int h1 = fnv(d, 0x811c9dc5), h2 = fnv(d, 0x01000193) | 1;\n    for (int i = 0; i < k; i++) if (!bits.get(Math.floorMod(h1 + i * h2, m))) return false;\n    return true; // possivelmente presente\n}"
 },
 "BoundedBlockingQueue.all": {
  "file": "eda/BoundedBlockingQueue.java",
  "code": "public final class BoundedBlockingQueue<T> {\n    private final Object[] items;\n    private int head, tail, count;\n    private final ReentrantLock lock = new ReentrantLock();\n    private final Condition notFull = lock.newCondition(), notEmpty = lock.newCondition();\n\n    public BoundedBlockingQueue(int capacity) { items = new Object[capacity]; }\n\n    public void put(T x) throws InterruptedException {\n        lock.lockInterruptibly();\n        try {\n            while (count == items.length) notFull.await();   // while, não if: spurious wakeups\n            items[tail] = x; tail = (tail + 1) % items.length; count++;\n            notEmpty.signal();\n        } finally { lock.unlock(); }\n    }\n\n    @SuppressWarnings(\"unchecked\")\n    public T take() throws InterruptedException {\n        lock.lockInterruptibly();\n        try {\n            while (count == 0) notEmpty.await();\n            T x = (T) items[head]; items[head] = null;       // anular: não reter referência\n            head = (head + 1) % items.length; count--;\n            notFull.signal();\n            return x;\n        } finally { lock.unlock(); }\n    }\n}"
 },
 "BstProblems.isValidBst": {
  "file": "eda/BstProblems.java",
  "code": "/** Validar BST: propagar limites (não basta comparar com os filhos). */\npublic static boolean isValidBst(TreeNode n) { return check(n, Long.MIN_VALUE, Long.MAX_VALUE); }\nprivate static boolean check(TreeNode n, long lo, long hi) {\n    if (n == null) return true;\n    if (n.val <= lo || n.val >= hi) return false;\n    return check(n.left, lo, n.val) && check(n.right, n.val, hi);\n}"
 },
 "BstProblems.lca": {
  "file": "eda/BstProblems.java",
  "code": "/** Ancestral comum mais baixo numa árvore binária. O(n). */\npublic static TreeNode lca(TreeNode root, TreeNode p, TreeNode q) {\n    if (root == null || root == p || root == q) return root;\n    TreeNode l = lca(root.left, p, q), r = lca(root.right, p, q);\n    return (l != null && r != null) ? root : (l != null ? l : r);\n}"
 },
 "BstProblems.levelOrder": {
  "file": "eda/BstProblems.java",
  "code": "public static List<List<Integer>> levelOrder(TreeNode root) {\n    List<List<Integer>> out = new ArrayList<>();\n    if (root == null) return out;\n    Deque<TreeNode> q = new ArrayDeque<>();\n    q.add(root);\n    while (!q.isEmpty()) {\n        int size = q.size();                    // fixar o tamanho do nível actual\n        List<Integer> level = new ArrayList<>(size);\n        for (int i = 0; i < size; i++) {\n            TreeNode n = q.poll();\n            level.add(n.val);\n            if (n.left != null) q.add(n.left);\n            if (n.right != null) q.add(n.right);\n        }\n        out.add(level);\n    }\n    return out;\n}"
 },
 "ConcurrentCounter.count": {
  "file": "eda/ConcurrentCounter.java",
  "code": "/** Contagem concorrente por chave com ConcurrentHashMap + LongAdder, em threads virtuais. */\npublic static Map<String, Long> count(List<List<String>> batches) throws InterruptedException {\n    ConcurrentHashMap<String, LongAdder> counts = new ConcurrentHashMap<>();\n    try (var pool = Executors.newVirtualThreadPerTaskExecutor()) {       // Java 21+: threads virtuais\n        for (List<String> batch : batches)\n            pool.submit(() -> {\n                for (String k : batch) counts.computeIfAbsent(k, x -> new LongAdder()).increment();\n            });\n    }                                                                      // close() espera pelas tarefas\n    Map<String, Long> out = new java.util.TreeMap<>();\n    counts.forEach((k, v) -> out.put(k, v.sum()));\n    return out;\n}"
 },
 "ConsistentHashRing.core": {
  "file": "eda/ConsistentHashRing.java",
  "code": "public void addNode(String node) {\n    for (int v = 0; v < vnodes; v++) ring.put(hash(node + \"#\" + v), node);\n}\npublic void removeNode(String node) {\n    for (int v = 0; v < vnodes; v++) ring.remove(hash(node + \"#\" + v));\n}\npublic String nodeFor(String key) {\n    if (ring.isEmpty()) throw new IllegalStateException(\"anel vazio\");\n    Map.Entry<Integer, String> e = ring.ceilingEntry(hash(key)); // primeiro vnode no sentido horário\n    return (e != null ? e : ring.firstEntry()).getValue();        // dá a volta ao anel\n}"
 },
 "Dp.knapsack": {
  "file": "eda/Dp.java",
  "code": "/** Mochila 0/1 com 1 dimensão: percorrer a capacidade de trás para a frente. */\npublic static int knapsack(int[] w, int[] v, int cap) {\n    int[] dp = new int[cap + 1];\n    for (int i = 0; i < w.length; i++)\n        for (int c = cap; c >= w[i]; c--)               // para trás: cada item usado no máximo uma vez\n            dp[c] = Math.max(dp[c], dp[c - w[i]] + v[i]);\n    return dp[cap];\n}"
 },
 "Dp.coinChange": {
  "file": "eda/Dp.java",
  "code": "/** Menor número de moedas para o montante; -1 se impossível. */\npublic static int coinChange(int[] coins, int amount) {\n    int INF = amount + 1;\n    int[] dp = new int[amount + 1];\n    Arrays.fill(dp, INF);\n    dp[0] = 0;\n    for (int a = 1; a <= amount; a++)\n        for (int c : coins)\n            if (c <= a) dp[a] = Math.min(dp[a], dp[a - c] + 1);\n    return dp[amount] >= INF ? -1 : dp[amount];\n}"
 },
 "Dp.lcs": {
  "file": "eda/Dp.java",
  "code": "public static int lcs(String a, String b) {\n    int[][] dp = new int[a.length() + 1][b.length() + 1];\n    for (int i = 1; i <= a.length(); i++)\n        for (int j = 1; j <= b.length(); j++)\n            dp[i][j] = a.charAt(i - 1) == b.charAt(j - 1)\n                    ? dp[i - 1][j - 1] + 1\n                    : Math.max(dp[i - 1][j], dp[i][j - 1]);\n    return dp[a.length()][b.length()];\n}"
 },
 "Dp.editDistance": {
  "file": "eda/Dp.java",
  "code": "public static int editDistance(String a, String b) {\n    int[] prev = new int[b.length() + 1], cur = new int[b.length() + 1];\n    for (int j = 0; j <= b.length(); j++) prev[j] = j;           // apagar/inserir tudo\n    for (int i = 1; i <= a.length(); i++) {\n        cur[0] = i;\n        for (int j = 1; j <= b.length(); j++) {\n            int sub = prev[j - 1] + (a.charAt(i - 1) == b.charAt(j - 1) ? 0 : 1);\n            cur[j] = Math.min(sub, Math.min(prev[j] + 1, cur[j - 1] + 1));\n        }\n        int[] t = prev; prev = cur; cur = t;                     // duas linhas bastam: O(min) espaço\n    }\n    return prev[b.length()];\n}"
 },
 "Dp.lis": {
  "file": "eda/Dp.java",
  "code": "/** Maior subsequência crescente em O(n log n): tails[k] = menor cauda de uma LIS de tamanho k+1. */\npublic static int lis(int[] a) {\n    int[] tails = new int[a.length];\n    int size = 0;\n    for (int x : a) {\n        int i = Arrays.binarySearch(tails, 0, size, x);\n        if (i < 0) i = -(i + 1);                        // ponto de inserção\n        tails[i] = x;\n        if (i == size) size++;\n    }\n    return size;\n}"
 },
 "DynamicArray.add": {
  "file": "eda/DynamicArray.java",
  "code": "public void add(T x) {\n    if (size == data.length) {\n        // crescimento geométrico (~1,5x): a soma das cópias é O(n) => add é O(1) amortizado\n        data = Arrays.copyOf(data, size + (size >> 1) + 1);\n    }\n    data[size++] = x;\n}"
 },
 "DynamicArray.removeAt": {
  "file": "eda/DynamicArray.java",
  "code": "@SuppressWarnings(\"unchecked\")\npublic T removeAt(int i) {\n    Objects.checkIndex(i, size);\n    T old = (T) data[i];\n    System.arraycopy(data, i + 1, data, i, size - i - 1); // O(n - i)\n    data[--size] = null; // não reter referência: evita fuga de memória\n    return old;\n}"
 },
 "GeoHash.encode": {
  "file": "eda/GeoHash.java",
  "code": "/** Intercala bits de longitude e latitude (bisecção sucessiva) e codifica em base32. */\npublic static String encode(double lat, double lon, int precision) {\n    double latLo = -90, latHi = 90, lonLo = -180, lonHi = 180;\n    StringBuilder sb = new StringBuilder();\n    boolean evenBit = true;                     // começa pela longitude\n    int bit = 0, ch = 0;\n    while (sb.length() < precision) {\n        if (evenBit) {\n            double mid = (lonLo + lonHi) / 2;\n            if (lon >= mid) { ch = (ch << 1) | 1; lonLo = mid; } else { ch <<= 1; lonHi = mid; }\n        } else {\n            double mid = (latLo + latHi) / 2;\n            if (lat >= mid) { ch = (ch << 1) | 1; latLo = mid; } else { ch <<= 1; latHi = mid; }\n        }\n        evenBit = !evenBit;\n        if (++bit == 5) { sb.append(BASE32.charAt(ch)); bit = 0; ch = 0; }\n    }\n    return sb.toString();\n}"
 },
 "GeoHash.haversine": {
  "file": "eda/GeoHash.java",
  "code": "/** Distância na esfera (km) entre dois pontos. */\npublic static double haversineKm(double lat1, double lon1, double lat2, double lon2) {\n    double R = 6371.0088;                       // raio médio da Terra (km)\n    double dLat = Math.toRadians(lat2 - lat1), dLon = Math.toRadians(lon2 - lon1);\n    double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)\n             + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);\n    return 2 * R * Math.asin(Math.sqrt(a));\n}"
 },
 "Graphs.bfs": {
  "file": "eda/Graphs.java",
  "code": "/** Caminho mais curto em nº de arestas (grafo não pesado). O(V+E). */\npublic static int[] bfsDistances(List<List<Integer>> g, int src) {\n    int[] dist = new int[g.size()];\n    Arrays.fill(dist, -1);\n    Deque<Integer> q = new ArrayDeque<>();\n    dist[src] = 0; q.add(src);\n    while (!q.isEmpty()) {\n        int u = q.poll();\n        for (int v : g.get(u)) if (dist[v] < 0) {   // marcar ao enfileirar, não ao desenfileirar\n            dist[v] = dist[u] + 1;\n            q.add(v);\n        }\n    }\n    return dist;\n}"
 },
 "Graphs.dijkstra": {
  "file": "eda/Graphs.java",
  "code": "/** Dijkstra com PriorityQueue e \"lazy deletion\". Pesos >= 0. O((V+E) log V). */\npublic static long[] dijkstra(List<List<Edge>> g, int src) {\n    long[] dist = new long[g.size()];\n    Arrays.fill(dist, Long.MAX_VALUE);\n    dist[src] = 0;\n    PriorityQueue<long[]> pq = new PriorityQueue<>(Comparator.comparingLong(x -> x[0]));\n    pq.add(new long[]{0, src});\n    while (!pq.isEmpty()) {\n        long[] cur = pq.poll();\n        int u = (int) cur[1];\n        if (cur[0] > dist[u]) continue;              // entrada obsoleta: já há melhor\n        for (Edge e : g.get(u)) {\n            long nd = cur[0] + e.w();\n            if (nd < dist[e.to()]) { dist[e.to()] = nd; pq.add(new long[]{nd, e.to()}); }\n        }\n    }\n    return dist;\n}"
 },
 "Graphs.topo": {
  "file": "eda/Graphs.java",
  "code": "/** Ordenação topológica (Kahn). Devolve lista vazia se houver ciclo. O(V+E). */\npublic static List<Integer> topoSort(int n, int[][] edges) {\n    List<List<Integer>> g = new ArrayList<>();\n    for (int i = 0; i < n; i++) g.add(new ArrayList<>());\n    int[] indeg = new int[n];\n    for (int[] e : edges) { g.get(e[0]).add(e[1]); indeg[e[1]]++; }\n    Deque<Integer> q = new ArrayDeque<>();\n    for (int i = 0; i < n; i++) if (indeg[i] == 0) q.add(i);\n    List<Integer> order = new ArrayList<>();\n    while (!q.isEmpty()) {\n        int u = q.poll();\n        order.add(u);\n        for (int v : g.get(u)) if (--indeg[v] == 0) q.add(v);\n    }\n    return order.size() == n ? order : List.of();   // sobraram nós => ciclo\n}"
 },
 "Graphs.numIslands": {
  "file": "eda/Graphs.java",
  "code": "/** Componentes ligadas numa grelha. DFS iterativa para não rebentar a pilha. */\npublic static int numIslands(char[][] grid) {\n    int rows = grid.length, cols = grid[0].length, count = 0;\n    int[][] dirs = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};\n    for (int r = 0; r < rows; r++) for (int c = 0; c < cols; c++) {\n        if (grid[r][c] != '1') continue;\n        count++;\n        Deque<int[]> st = new ArrayDeque<>();\n        st.push(new int[]{r, c}); grid[r][c] = '0';\n        while (!st.isEmpty()) {\n            int[] p = st.pop();\n            for (int[] d : dirs) {\n                int nr = p[0] + d[0], nc = p[1] + d[1];\n                if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] == '1') {\n                    grid[nr][nc] = '0'; st.push(new int[]{nr, nc});\n                }\n            }\n        }\n    }\n    return count;\n}"
 },
 "Graphs.networkDelay": {
  "file": "eda/Graphs.java",
  "code": "/** Tempo para o sinal chegar a todos os nós (Dijkstra); -1 se algum for inalcançável. Nós 1..n. */\npublic static int networkDelay(int[][] times, int n, int k) {\n    List<List<Edge>> g = new ArrayList<>();\n    for (int i = 0; i <= n; i++) g.add(new ArrayList<>());\n    for (int[] t : times) g.get(t[0]).add(new Edge(t[1], t[2]));\n    long[] dist = dijkstra(g, k);\n    long worst = 0;\n    for (int i = 1; i <= n; i++) {\n        if (dist[i] == Long.MAX_VALUE) return -1;\n        worst = Math.max(worst, dist[i]);\n    }\n    return (int) worst;\n}"
 },
 "Graphs.redundantConnection": {
  "file": "eda/Graphs.java",
  "code": "/** A aresta que fecha o primeiro ciclo (grafo que seria uma árvore + 1 aresta). Union-Find. */\npublic static int[] redundantConnection(int[][] edges) {\n    UnionFind uf = new UnionFind(edges.length + 1);\n    for (int[] e : edges) if (!uf.union(e[0], e[1])) return e;   // já ligados => esta aresta fecha o ciclo\n    return new int[0];\n}"
 },
 "Graphs.kruskal": {
  "file": "eda/Graphs.java",
  "code": "/** Peso da árvore de cobertura mínima (Kruskal): ordenar arestas + Union-Find. O(E log E). */\npublic static long kruskal(int n, int[][] edges) {\n    int[][] sorted = edges.clone();\n    Arrays.sort(sorted, Comparator.comparingInt(e -> e[2]));\n    UnionFind uf = new UnionFind(n);\n    long total = 0;\n    int used = 0;\n    for (int[] e : sorted) {\n        if (uf.union(e[0], e[1])) { total += e[2]; if (++used == n - 1) break; }\n    }\n    return used == n - 1 ? total : -1;                  // -1: grafo não ligado\n}"
 },
 "Greedy.intervals": {
  "file": "eda/Greedy.java",
  "code": "/** Máximo de intervalos sem sobreposição: ordenar pelo FIM e escolher o que acaba primeiro. */\npublic static int maxNonOverlapping(int[][] iv) {\n    int[][] s = iv.clone();\n    Arrays.sort(s, Comparator.comparingInt(x -> x[1]));\n    int count = 0, end = Integer.MIN_VALUE;\n    for (int[] x : s) if (x[0] >= end) { count++; end = x[1]; }\n    return count;\n}"
 },
 "Greedy.huffman": {
  "file": "eda/Greedy.java",
  "code": "/** Custo total de Huffman: juntar sempre os dois menores pesos (min-heap). O(n log n). */\npublic static long huffmanCost(int[] freq) {\n    PriorityQueue<Long> pq = new PriorityQueue<>();\n    for (int f : freq) pq.add((long) f);\n    long cost = 0;\n    while (pq.size() > 1) {\n        long m = pq.poll() + pq.poll();\n        cost += m;                                            // cada fusão soma um bit a todos os símbolos abaixo\n        pq.add(m);\n    }\n    return cost;\n}"
 },
 "Greedy.jump": {
  "file": "eda/Greedy.java",
  "code": "/** Alcançar o fim saltando até a[i]: guardar o alcance máximo. O(n). */\npublic static boolean canJump(int[] a) {\n    int reach = 0;\n    for (int i = 0; i < a.length; i++) {\n        if (i > reach) return false;                          // buraco inalcançável\n        reach = Math.max(reach, i + a[i]);\n    }\n    return true;\n}"
 },
 "HeapProblems.kLargest": {
  "file": "eda/HeapProblems.java",
  "code": "/** Os k maiores de um fluxo: min-heap de tamanho k. O(n log k) tempo, O(k) espaço. */\npublic static int[] kLargest(int[] a, int k) {\n    PriorityQueue<Integer> pq = new PriorityQueue<>(k); // min-heap: a raiz é o k-ésimo maior\n    for (int x : a) {\n        if (pq.size() < k) pq.offer(x);\n        else if (x > pq.peek()) { pq.poll(); pq.offer(x); }\n    }\n    int[] out = new int[pq.size()];\n    for (int i = out.length - 1; i >= 0; i--) out[i] = pq.poll(); // decrescente\n    return out;\n}"
 },
 "HeapProblems.MedianFinder": {
  "file": "eda/HeapProblems.java",
  "code": "/** Mediana em fluxo: duas heaps. add O(log n), mediana O(1). */\npublic static final class MedianFinder {\n    private final PriorityQueue<Integer> lo = new PriorityQueue<>(Comparator.reverseOrder()); // max-heap\n    private final PriorityQueue<Integer> hi = new PriorityQueue<>();                          // min-heap\n    public void add(int x) {\n        lo.offer(x);\n        hi.offer(lo.poll());                  // garante max(lo) <= min(hi)\n        if (hi.size() > lo.size()) lo.offer(hi.poll()); // lo tem o mesmo ou mais um\n    }\n    public double median() {\n        return lo.size() > hi.size() ? lo.peek() : (lo.peek() + hi.peek()) / 2.0;\n    }\n}"
 },
 "HeapProblems.mergeK": {
  "file": "eda/HeapProblems.java",
  "code": "/** Fusão de k listas ordenadas: heap com k cabeças. O(N log k). */\npublic static int[] mergeK(int[][] lists) {\n    record Head(int val, int list, int idx) {}\n    PriorityQueue<Head> pq = new PriorityQueue<>(Comparator.comparingInt(Head::val));\n    int total = 0;\n    for (int i = 0; i < lists.length; i++) {\n        total += lists[i].length;\n        if (lists[i].length > 0) pq.offer(new Head(lists[i][0], i, 0));\n    }\n    int[] out = new int[total];\n    for (int p = 0; p < total; p++) {\n        Head h = pq.poll();\n        out[p] = h.val();\n        if (h.idx() + 1 < lists[h.list()].length)\n            pq.offer(new Head(lists[h.list()][h.idx() + 1], h.list(), h.idx() + 1));\n    }\n    return out;\n}"
 },
 "HyperLogLog.core": {
  "file": "eda/HyperLogLog.java",
  "code": "public void add(long item) {\n    long h = mix(item);\n    int idx = (int) (h >>> (64 - p));                         // p bits altos escolhem o registo\n    long rest = h << p;                                        // bits restantes alinhados à esquerda\n    int rank = Long.numberOfLeadingZeros(rest | (1L << (p - 1))) + 1; // posição do primeiro 1\n    if (rank > reg[idx]) reg[idx] = (byte) rank;\n}\npublic double estimate() {\n    double alpha = m == 16 ? 0.673 : m == 32 ? 0.697 : m == 64 ? 0.709 : 0.7213 / (1 + 1.079 / m);\n    double sum = 0; int zeros = 0;\n    for (byte r : reg) { sum += Math.pow(2, -r); if (r == 0) zeros++; }\n    double e = alpha * m * (double) m / sum;\n    if (e <= 2.5 * m && zeros > 0) return m * Math.log((double) m / zeros); // contagem linear para n pequeno\n    return e;\n}"
 },
 "Leaderboard.core": {
  "file": "eda/Leaderboard.java",
  "code": "public void setScore(String name, long score) {\n    Entry old = byName.get(name);\n    if (old != null) sorted.remove(old);          // remover a entrada antiga ANTES de inserir a nova\n    Entry e = new Entry(name, score);\n    byName.put(name, e);\n    sorted.add(e);                                // O(log n)\n}\npublic List<String> top(int k) {\n    List<String> out = new ArrayList<>(k);\n    for (Entry e : sorted) { if (out.size() == k) break; out.add(e.name()); }\n    return out;                                   // O(k)\n}\n/** Posição (1 = primeiro). headSet().size() é O(n) no JDK; com muitos jogadores usar árvore com contagem de subárvores (ou ZSET do Redis, O(log n)). */\npublic int rank(String name) {\n    Entry e = byName.get(name);\n    return e == null ? -1 : sorted.headSet(e).size() + 1;\n}"
 },
 "LinearProbingMap.put": {
  "file": "eda/LinearProbingMap.java",
  "code": "public void put(K k, V v) {\n    if (size * 2 >= keys.length) resize(keys.length * 2); // carga máxima 0,5\n    int i = index(k, keys.length);\n    while (keys[i] != null) {\n        if (keys[i].equals(k)) { vals[i] = v; return; }\n        i = (i + 1) & (keys.length - 1);                  // sondagem linear\n    }\n    keys[i] = k; vals[i] = v; size++;\n}\n@SuppressWarnings(\"unchecked\")\npublic V get(K k) {\n    for (int i = index(k, keys.length); keys[i] != null; i = (i + 1) & (keys.length - 1))\n        if (keys[i].equals(k)) return (V) vals[i];\n    return null;\n}"
 },
 "LinearProbingMap.remove": {
  "file": "eda/LinearProbingMap.java",
  "code": "/** Remoção sem tombstones: reinserir o resto do cluster (Sedgewick, Algorithms 4e). */\n@SuppressWarnings(\"unchecked\")\npublic void remove(K k) {\n    int mask = keys.length - 1, i = index(k, keys.length);\n    while (keys[i] != null && !keys[i].equals(k)) i = (i + 1) & mask;\n    if (keys[i] == null) return;\n    keys[i] = null; vals[i] = null; size--;\n    for (i = (i + 1) & mask; keys[i] != null; i = (i + 1) & mask) {\n        K rk = (K) keys[i]; V rv = (V) vals[i];\n        keys[i] = null; vals[i] = null; size--;\n        put(rk, rv);\n    }\n}"
 },
 "ListAlgos.reverse": {
  "file": "eda/ListAlgos.java",
  "code": "public static ListNode reverse(ListNode head) {\n    ListNode prev = null, cur = head;\n    while (cur != null) {\n        ListNode next = cur.next; // 1) guardar o resto antes de partir a ligação\n        cur.next = prev;          // 2) inverter a seta\n        prev = cur;               // 3) avançar prev\n        cur = next;               // 4) avançar cur\n    }\n    return prev;\n}"
 },
 "ListAlgos.hasCycle": {
  "file": "eda/ListAlgos.java",
  "code": "/** Floyd: se há ciclo, o rápido apanha o lento. O(n) tempo, O(1) espaço. */\npublic static boolean hasCycle(ListNode head) {\n    ListNode slow = head, fast = head;\n    while (fast != null && fast.next != null) {\n        slow = slow.next;\n        fast = fast.next.next;\n        if (slow == fast) return true;\n    }\n    return false;\n}"
 },
 "ListAlgos.mergeTwo": {
  "file": "eda/ListAlgos.java",
  "code": "public static ListNode mergeTwo(ListNode a, ListNode b) {\n    ListNode dummy = new ListNode(0), tail = dummy; // sentinela evita casos especiais da cabeça\n    while (a != null && b != null) {\n        if (a.val <= b.val) { tail.next = a; a = a.next; }   // <= mantém a estabilidade\n        else { tail.next = b; b = b.next; }\n        tail = tail.next;\n    }\n    tail.next = (a != null) ? a : b;\n    return dummy.next;\n}"
 },
 "ListAlgos.removeNthFromEnd": {
  "file": "eda/ListAlgos.java",
  "code": "public static ListNode removeNthFromEnd(ListNode head, int n) {\n    ListNode dummy = new ListNode(0, head), lead = dummy, lag = dummy;\n    for (int i = 0; i < n; i++) lead = lead.next;  // lead avança n passos\n    while (lead.next != null) { lead = lead.next; lag = lag.next; }\n    lag.next = lag.next.next;                      // lag está no nó anterior ao alvo\n    return dummy.next;\n}"
 },
 "ListAlgos.isPalindrome": {
  "file": "eda/ListAlgos.java",
  "code": "public static boolean isPalindrome(ListNode head) {\n    if (head == null || head.next == null) return true;\n    ListNode slow = head, fast = head;\n    while (fast != null && fast.next != null) { slow = slow.next; fast = fast.next.next; }\n    ListNode second = reverse(slow);             // segunda metade invertida\n    ListNode a = head, b = second;\n    boolean ok = true;\n    while (b != null) {                          // b é a mais curta (ou igual)\n        if (a.val != b.val) { ok = false; break; }\n        a = a.next; b = b.next;\n    }\n    reverse(second);                             // repor a lista original\n    return ok;\n}"
 },
 "LruCache.core": {
  "file": "eda/LruCache.java",
  "code": "public V get(K key) {\n    Node n = index.get(key);\n    if (n == null) return null;\n    unlink(n); pushFront(n);           // passa a mais recente\n    return n.val;\n}\npublic void put(K key, V val) {\n    Node n = index.get(key);\n    if (n != null) { n.val = val; unlink(n); pushFront(n); return; }\n    if (index.size() == capacity) {\n        Node lru = tail.prev;          // o menos recente está antes da sentinela final\n        unlink(lru);\n        index.remove(lru.key);         // por isso o nó guarda a chave\n    }\n    n = new Node(key, val);\n    index.put(key, n);\n    pushFront(n);\n}\nprivate void unlink(Node n) { n.prev.next = n.next; n.next.prev = n.prev; }\nprivate void pushFront(Node n) {\n    n.next = head.next; n.prev = head;\n    head.next.prev = n; head.next = n;\n}"
 },
 "LruLinkedHashMap.all": {
  "file": "eda/LruLinkedHashMap.java",
  "code": "/** LRU em 6 linhas: LinkedHashMap com ordem de acesso e despejo do mais antigo. Não é thread-safe. */\npublic final class LruLinkedHashMap<K, V> extends LinkedHashMap<K, V> {\n    private final int capacity;\n    public LruLinkedHashMap(int capacity) {\n        super(16, 0.75f, true);                    // accessOrder = true: get() move para o fim\n        this.capacity = capacity;\n    }\n    @Override protected boolean removeEldestEntry(Map.Entry<K, V> eldest) {\n        return size() > capacity;                  // chamado após cada put\n    }\n}"
 },
 "MinHeap.offer": {
  "file": "eda/MinHeap.java",
  "code": "public void offer(int x) {\n    if (n == a.length) a = Arrays.copyOf(a, n * 2);\n    a[n] = x;\n    siftUp(n++);\n}\nprivate void siftUp(int i) {\n    while (i > 0) {\n        int p = (i - 1) >>> 1;\n        if (a[p] <= a[i]) break;\n        swap(p, i);\n        i = p;\n    }\n}"
 },
 "MinHeap.poll": {
  "file": "eda/MinHeap.java",
  "code": "public int poll() {\n    if (n == 0) throw new NoSuchElementException();\n    int min = a[0];\n    a[0] = a[--n];          // último para a raiz\n    siftDown(0);\n    return min;\n}\nprivate void siftDown(int i) {\n    for (;;) {\n        int l = 2 * i + 1, r = l + 1, s = i;\n        if (l < n && a[l] < a[s]) s = l;\n        if (r < n && a[r] < a[s]) s = r;\n        if (s == i) return;\n        swap(i, s);\n        i = s;\n    }\n}"
 },
 "Patterns.twoSum": {
  "file": "eda/Patterns.java",
  "code": "/** Índices de dois números que somam alvo. O(n) com mapa valor -> índice. */\npublic static int[] twoSum(int[] a, int target) {\n    Map<Integer, Integer> seen = new HashMap<>();\n    for (int i = 0; i < a.length; i++) {\n        Integer j = seen.get(target - a[i]);       // procurar o complemento ANTES de inserir\n        if (j != null) return new int[]{j, i};\n        seen.put(a[i], i);\n    }\n    return new int[0];\n}"
 },
 "Patterns.longestUnique": {
  "file": "eda/Patterns.java",
  "code": "/** Maior substring sem repetições: janela deslizante. O(n). */\npublic static int longestUnique(String s) {\n    Map<Character, Integer> last = new HashMap<>();\n    int best = 0, left = 0;\n    for (int r = 0; r < s.length(); r++) {\n        Integer prev = last.put(s.charAt(r), r);\n        if (prev != null && prev >= left) left = prev + 1;   // saltar para depois da repetição\n        best = Math.max(best, r - left + 1);\n    }\n    return best;\n}"
 },
 "Patterns.kadane": {
  "file": "eda/Patterns.java",
  "code": "public static int maxSubarray(int[] a) {\n    int best = a[0], cur = a[0];\n    for (int i = 1; i < a.length; i++) {\n        cur = Math.max(a[i], cur + a[i]);          // continuar ou recomeçar aqui\n        best = Math.max(best, cur);\n    }\n    return best;\n}"
 },
 "Patterns.threeSum": {
  "file": "eda/Patterns.java",
  "code": "/** Triplos únicos com soma 0: ordenar + dois ponteiros. O(n²). */\npublic static List<List<Integer>> threeSum(int[] a) {\n    Arrays.sort(a);\n    List<List<Integer>> out = new ArrayList<>();\n    for (int i = 0; i < a.length - 2; i++) {\n        if (i > 0 && a[i] == a[i - 1]) continue;   // evitar duplicados no primeiro elemento\n        int l = i + 1, r = a.length - 1;\n        while (l < r) {\n            int s = a[i] + a[l] + a[r];\n            if (s == 0) {\n                out.add(List.of(a[i], a[l], a[r]));\n                while (l < r && a[l] == a[l + 1]) l++;\n                while (l < r && a[r] == a[r - 1]) r--;\n                l++; r--;\n            } else if (s < 0) l++; else r--;\n        }\n    }\n    return out;\n}"
 },
 "Patterns.permutations": {
  "file": "eda/Patterns.java",
  "code": "public static List<List<Integer>> permutations(int[] a) {\n    List<List<Integer>> out = new ArrayList<>();\n    backtrack(a, new boolean[a.length], new ArrayList<>(), out);\n    return out;\n}\nprivate static void backtrack(int[] a, boolean[] used, List<Integer> cur, List<List<Integer>> out) {\n    if (cur.size() == a.length) { out.add(new ArrayList<>(cur)); return; } // copiar: cur é reutilizado\n    for (int i = 0; i < a.length; i++) {\n        if (used[i]) continue;\n        used[i] = true; cur.add(a[i]);              // escolher\n        backtrack(a, used, cur, out);               // explorar\n        cur.remove(cur.size() - 1); used[i] = false; // desfazer\n    }\n}"
 },
 "Patterns.mergeIntervals": {
  "file": "eda/Patterns.java",
  "code": "public static int[][] mergeIntervals(int[][] iv) {\n    int[][] s = iv.clone();\n    Arrays.sort(s, Comparator.comparingInt(x -> x[0]));\n    List<int[]> out = new ArrayList<>();\n    for (int[] cur : s) {\n        if (out.isEmpty() || out.getLast()[1] < cur[0]) out.add(cur.clone()); // getLast: SequencedCollection (Java 21)\n        else out.getLast()[1] = Math.max(out.getLast()[1], cur[1]);\n    }\n    return out.toArray(new int[0][]);\n}"
 },
 "Patterns.groupAnagrams": {
  "file": "eda/Patterns.java",
  "code": "/** Agrupar anagramas: chave canónica = contagem de letras (O(n·k), sem ordenar). */\npublic static List<List<String>> groupAnagrams(String[] words) {\n    Map<String, List<String>> groups = new HashMap<>();\n    for (String w : words) {\n        int[] count = new int[26];\n        for (char c : w.toCharArray()) count[c - 'a']++;\n        groups.computeIfAbsent(Arrays.toString(count), k -> new ArrayList<>()).add(w);\n    }\n    return new ArrayList<>(groups.values());\n}"
 },
 "Patterns.longestConsecutive": {
  "file": "eda/Patterns.java",
  "code": "/** Maior sequência de inteiros consecutivos, sem ordenar: O(n) com HashSet. */\npublic static int longestConsecutive(int[] a) {\n    Set<Integer> set = new HashSet<>();\n    for (int x : a) set.add(x);\n    int best = 0;\n    for (int x : set) {\n        if (set.contains(x - 1)) continue;          // só começar nos inícios de sequência\n        int len = 1;\n        while (set.contains(x + len)) len++;\n        best = Math.max(best, len);\n    }\n    return best;\n}"
 },
 "Patterns.topKFrequent": {
  "file": "eda/Patterns.java",
  "code": "/** Top-k mais frequentes: contagem + bucket sort por frequência, O(n). */\npublic static int[] topKFrequent(int[] a, int k) {\n    Map<Integer, Integer> freq = new HashMap<>();\n    for (int x : a) freq.merge(x, 1, Integer::sum);\n    List<Integer>[] buckets = new List[a.length + 1];   // índice = frequência\n    for (var e : freq.entrySet()) {\n        if (buckets[e.getValue()] == null) buckets[e.getValue()] = new ArrayList<>();\n        buckets[e.getValue()].add(e.getKey());\n    }\n    int[] out = new int[k];\n    int n = 0;\n    for (int f = buckets.length - 1; f > 0 && n < k; f--)\n        if (buckets[f] != null) for (int x : buckets[f]) { if (n < k) out[n++] = x; }\n    return out;\n}"
 },
 "Patterns.subarraySum": {
  "file": "eda/Patterns.java",
  "code": "/** Nº de subarrays com soma k (aceita negativos): prefix sums + mapa. O(n). */\npublic static int subarraySum(int[] nums, int k) {\n    Map<Long, Integer> seen = new HashMap<>();\n    seen.put(0L, 1);                 // prefixo vazio: cobre subarrays que começam em 0\n    long prefix = 0;\n    int count = 0;\n    for (int x : nums) {\n        prefix += x;\n        count += seen.getOrDefault(prefix - k, 0);\n        seen.merge(prefix, 1, Integer::sum);\n    }\n    return count;\n}"
 },
 "Quadtree.core": {
  "file": "eda/Quadtree.java",
  "code": "public boolean insert(Point p) {\n    if (!bounds.contains(p)) return false;\n    if (kids == null) {\n        // MAX_DEPTH: pontos coincidentes nunca se separam; sem limite, subdividir seria recursão infinita\n        if (pts.size() < CAP || depth == MAX_DEPTH) { pts.add(p); return true; }\n        subdivide();\n    }\n    for (Quadtree k : kids) if (k.insert(p)) return true;\n    return false;\n}\nprivate void subdivide() {\n    double mx = (bounds.x0() + bounds.x1()) / 2, my = (bounds.y0() + bounds.y1()) / 2;\n    kids = new Quadtree[]{\n        new Quadtree(new Rect(bounds.x0(), bounds.y0(), mx, my), depth + 1), new Quadtree(new Rect(mx, bounds.y0(), bounds.x1(), my), depth + 1),\n        new Quadtree(new Rect(bounds.x0(), my, mx, bounds.y1()), depth + 1), new Quadtree(new Rect(mx, my, bounds.x1(), bounds.y1()), depth + 1)};\n    for (Point q : pts) for (Quadtree k : kids) if (k.insert(q)) break;\n    pts.clear();\n}\npublic List<Point> query(Rect r, List<Point> out) {\n    if (!bounds.intersects(r)) return out;       // poda: região disjunta, ignorar a subárvore\n    for (Point p : pts) if (r.contains(p)) out.add(p);\n    if (kids != null) for (Quadtree k : kids) k.query(r, out);\n    return out;\n}"
 },
 "RangeMin.sparseTable": {
  "file": "eda/RangeMin.java",
  "code": "/** Sparse table: mínimo de intervalo em O(1) após O(n log n). Só para dados estáticos. */\npublic static final class SparseTable {\n    private final int[][] t;\n    private final int[] log;\n    public SparseTable(int[] a) {\n        int n = a.length, k = 32 - Integer.numberOfLeadingZeros(n);\n        t = new int[k][];\n        t[0] = a.clone();\n        for (int j = 1; j < k; j++) {\n            t[j] = new int[n - (1 << j) + 1];\n            for (int i = 0; i + (1 << j) <= n; i++)\n                t[j][i] = Math.min(t[j - 1][i], t[j - 1][i + (1 << (j - 1))]);   // dois blocos de 2^(j-1)\n        }\n        log = new int[n + 2];\n        for (int i = 2; i <= n + 1; i++) log[i] = log[i >> 1] + 1;\n    }\n    public int min(int l, int r) {                                             // [l, r] inclusivo\n        int j = log[r - l + 1];\n        return Math.min(t[j][l], t[j][r - (1 << j) + 1]);                      // blocos que se sobrepõem: ok para o mínimo\n    }\n}"
 },
 "RangeMin.slidingMax": {
  "file": "eda/RangeMin.java",
  "code": "/** Máximo de cada janela de tamanho k com deque monótono decrescente de índices. O(n). */\npublic static int[] slidingMax(int[] a, int k) {\n    int[] out = new int[a.length - k + 1];\n    Deque<Integer> dq = new ArrayDeque<>();\n    for (int i = 0; i < a.length; i++) {\n        while (!dq.isEmpty() && a[dq.peekLast()] <= a[i]) dq.pollLast();      // dominados nunca serão máximo\n        dq.addLast(i);\n        if (dq.peekFirst() <= i - k) dq.pollFirst();                           // saiu da janela\n        if (i >= k - 1) out[i - k + 1] = a[dq.peekFirst()];\n    }\n    return out;\n}"
 },
 "Fenwick": {
  "file": "eda/RangeQueries.java",
  "code": "/** Árvore de Fenwick (BIT): soma de prefixo e actualização pontual em O(log n). */\npublic static final class Fenwick {\n    private final long[] bit;\n    public Fenwick(int n) { bit = new long[n + 1]; }       // índices 1..n\n    public void add(int i, long delta) {                    // i em base 1\n        for (; i < bit.length; i += i & -i) bit[i] += delta;\n    }\n    public long prefix(int i) {\n        long s = 0;\n        for (; i > 0; i -= i & -i) s += bit[i];\n        return s;\n    }\n    public long range(int l, int r) { return prefix(r) - prefix(l - 1); }\n}"
 },
 "SegmentTree": {
  "file": "eda/RangeQueries.java",
  "code": "/** Árvore de segmentos iterativa (soma). Consulta em [l, r) e update pontual, O(log n). */\npublic static final class SegmentTree {\n    private final int n;\n    private final long[] t;\n    public SegmentTree(int[] a) {\n        n = a.length; t = new long[2 * n];\n        for (int i = 0; i < n; i++) t[n + i] = a[i];\n        for (int i = n - 1; i > 0; i--) t[i] = t[2 * i] + t[2 * i + 1];\n    }\n    public void set(int i, long v) {\n        for (t[i += n] = v; i > 1; i >>= 1) t[i >> 1] = t[i] + t[i ^ 1];\n    }\n    public long query(int l, int r) {                       // [l, r)\n        long s = 0;\n        for (l += n, r += n; l < r; l >>= 1, r >>= 1) {\n            if ((l & 1) == 1) s += t[l++];\n            if ((r & 1) == 1) s += t[--r];\n        }\n        return s;\n    }\n}"
 },
 "RateLimiters.tokenBucket": {
  "file": "eda/RateLimiters.java",
  "code": "/** Token bucket: permite rajadas até `capacity` e depois ritmo médio `refillPerSec`. Relógio injectado (testável). */\npublic static final class TokenBucket {\n    private final double capacity, refillPerNano;\n    private final LongSupplier nanos;\n    private double tokens;\n    private long last;\n    public TokenBucket(double capacity, double refillPerSec, LongSupplier nanos) {\n        this.capacity = capacity; this.refillPerNano = refillPerSec / 1e9; this.nanos = nanos;\n        this.tokens = capacity; this.last = nanos.getAsLong();\n    }\n    public synchronized boolean tryAcquire() {\n        long now = nanos.getAsLong();\n        tokens = Math.min(capacity, tokens + (now - last) * refillPerNano);   // reabastecer em lazy, sem thread\n        last = now;\n        if (tokens < 1) return false;\n        tokens -= 1;\n        return true;\n    }\n}"
 },
 "RateLimiters.slidingWindow": {
  "file": "eda/RateLimiters.java",
  "code": "/** Janela deslizante aproximada: pondera a janela anterior pela fracção que ainda se sobrepõe. O(1) memória. */\npublic static final class SlidingWindowCounter {\n    private final int limit;\n    private final long windowMs;\n    private final LongSupplier millis;\n    private long windowStart, prev, cur;\n    public SlidingWindowCounter(int limit, long windowMs, LongSupplier millis) {\n        this.limit = limit; this.windowMs = windowMs; this.millis = millis;\n        this.windowStart = millis.getAsLong() / windowMs * windowMs;\n    }\n    public synchronized boolean tryAcquire() {\n        long now = millis.getAsLong(), start = now / windowMs * windowMs;\n        if (start != windowStart) {                                            // avançou de janela\n            prev = (start - windowStart == windowMs) ? cur : 0;                // saltou 2+ janelas: anterior vazia\n            cur = 0; windowStart = start;\n        }\n        double overlap = 1.0 - (double) (now - windowStart) / windowMs;        // fracção da janela anterior ainda visível\n        if (prev * overlap + cur + 1 > limit) return false;\n        cur++;\n        return true;\n    }\n}"
 },
 "RingBuffer.offer": {
  "file": "eda/RingBuffer.java",
  "code": "public boolean offer(int x) {\n    if (size == buf.length) return false;\n    buf[(head + size) % buf.length] = x; // cauda = head + size (módulo)\n    size++;\n    return true;\n}\npublic int poll() {\n    if (size == 0) throw new java.util.NoSuchElementException();\n    int x = buf[head];\n    head = (head + 1) % buf.length;\n    size--;\n    return x;\n}"
 },
 "Sketches.countMin": {
  "file": "eda/Sketches.java",
  "code": "/** Count-Min Sketch: estimativa de frequência com sobrestimação limitada, nunca subestima. */\npublic static final class CountMin {\n    private final int w, d;\n    private final long[][] t;\n    public CountMin(double epsilon, double delta) {\n        this.w = (int) Math.ceil(Math.E / epsilon);               // erro <= epsilon·N\n        this.d = (int) Math.ceil(Math.log(1 / delta));            // com probabilidade >= 1 - delta\n        this.t = new long[d][w];\n    }\n    private int idx(String s, int row) {\n        long h = s.hashCode() * 0x9E3779B97F4A7C15L + row * 0xC2B2AE3D27D4EB4FL;\n        h ^= h >>> 33; h *= 0xFF51AFD7ED558CCDL; h ^= h >>> 33;\n        return (int) Long.remainderUnsigned(h, w);\n    }\n    public void add(String s) { for (int r = 0; r < d; r++) t[r][idx(s, r)]++; }\n    public long estimate(String s) {\n        long m = Long.MAX_VALUE;\n        for (int r = 0; r < d; r++) m = Math.min(m, t[r][idx(s, r)]);  // o mínimo sofre menos colisões\n        return m;\n    }\n}"
 },
 "Sketches.misraGries": {
  "file": "eda/Sketches.java",
  "code": "/** Misra-Gries: com k-1 contadores, todo o elemento com frequência > n/k fica garantidamente nos candidatos. */\npublic static Map<String, Integer> misraGries(Iterable<String> stream, int k) {\n    Map<String, Integer> c = new HashMap<>();\n    for (String x : stream) {\n        if (c.containsKey(x)) c.merge(x, 1, Integer::sum);\n        else if (c.size() < k - 1) c.put(x, 1);\n        else {                                                    // sem espaço: decrementar todos\n            c.replaceAll((key, v) -> v - 1);\n            c.values().removeIf(v -> v == 0);\n        }\n    }\n    return c;\n}"
 },
 "SkipList.core": {
  "file": "eda/SkipList.java",
  "code": "public boolean contains(int key) {\n    Node x = head;\n    for (int i = level - 1; i >= 0; i--)\n        while (x.next[i] != null && x.next[i].key < key) x = x.next[i]; // avançar no nível i\n    x = x.next[0];\n    return x != null && x.key == key;\n}\npublic void insert(int key) {\n    Node[] update = new Node[MAX_LEVEL];\n    Node x = head;\n    for (int i = level - 1; i >= 0; i--) {\n        while (x.next[i] != null && x.next[i].key < key) x = x.next[i];\n        update[i] = x;                                   // último nó antes da chave em cada nível\n    }\n    Node nx = x.next[0];\n    if (nx != null && nx.key == key) return;\n    int lvl = randomLevel();\n    for (int i = level; i < lvl; i++) update[i] = head;\n    level = Math.max(level, lvl);\n    Node n = new Node(key, lvl);\n    for (int i = 0; i < lvl; i++) { n.next[i] = update[i].next[i]; update[i].next[i] = n; }\n}"
 },
 "Sorts.mergeSort": {
  "file": "eda/Sorts.java",
  "code": "/** Merge sort estável: O(n log n) sempre, O(n) espaço. */\npublic static void mergeSort(int[] a) { sort(a, new int[a.length], 0, a.length - 1); }\nprivate static void sort(int[] a, int[] tmp, int lo, int hi) {\n    if (lo >= hi) return;\n    int mid = lo + ((hi - lo) >>> 1);          // evita overflow de (lo+hi)/2\n    sort(a, tmp, lo, mid); sort(a, tmp, mid + 1, hi);\n    System.arraycopy(a, lo, tmp, lo, hi - lo + 1);\n    int i = lo, j = mid + 1;\n    for (int k = lo; k <= hi; k++) {\n        if (i > mid) a[k] = tmp[j++];\n        else if (j > hi) a[k] = tmp[i++];\n        else a[k] = tmp[i] <= tmp[j] ? tmp[i++] : tmp[j++];   // <= => estável\n    }\n}"
 },
 "Sorts.quickselect": {
  "file": "eda/Sorts.java",
  "code": "/** k-ésimo menor (k a partir de 0) em O(n) esperado. */\npublic static int quickselect(int[] a, int k) {\n    int[] b = a.clone();\n    int lo = 0, hi = b.length - 1;\n    var rnd = java.util.concurrent.ThreadLocalRandom.current();\n    while (lo < hi) {\n        int p = b[lo + rnd.nextInt(hi - lo + 1)];   // pivô aleatório evita o pior caso previsível\n        int i = lo, j = hi;\n        while (i <= j) {\n            while (b[i] < p) i++;\n            while (b[j] > p) j--;\n            if (i <= j) { int t = b[i]; b[i] = b[j]; b[j] = t; i++; j--; }\n        }\n        if (k <= j) hi = j; else if (k >= i) lo = i; else return b[k];\n    }\n    return b[k];\n}"
 },
 "Sorts.binarySearch": {
  "file": "eda/Sorts.java",
  "code": "/** Primeira posição com a[i] >= x (lower bound). Base de todas as variantes. */\npublic static int lowerBound(int[] a, int x) {\n    int lo = 0, hi = a.length;                   // intervalo [lo, hi)\n    while (lo < hi) {\n        int mid = lo + ((hi - lo) >>> 1);\n        if (a[mid] < x) lo = mid + 1; else hi = mid;\n    }\n    return lo;\n}"
 },
 "Sorts.minCapacity": {
  "file": "eda/Sorts.java",
  "code": "/** Pesquisa binária na resposta: menor capacidade que entrega tudo em `days` dias. */\npublic static int minCapacity(int[] w, int days) {\n    int lo = 0, hi = 0;\n    for (int x : w) { lo = Math.max(lo, x); hi += x; }\n    while (lo < hi) {\n        int mid = lo + ((hi - lo) >>> 1);\n        if (daysNeeded(w, mid) <= days) hi = mid;   // funciona: tentar menor\n        else lo = mid + 1;\n    }\n    return lo;\n}\nprivate static int daysNeeded(int[] w, int cap) {\n    int days = 1, load = 0;\n    for (int x : w) {\n        if (load + x > cap) { days++; load = 0; }\n        load += x;\n    }\n    return days;\n}"
 },
 "Stacks.isValid": {
  "file": "eda/Stacks.java",
  "code": "public static boolean isValid(String s) {\n    Deque<Character> st = new ArrayDeque<>(); // ArrayDeque, não Stack (legado, sincronizado)\n    for (char c : s.toCharArray()) {\n        switch (c) {\n            case '(' -> st.push(')');\n            case '[' -> st.push(']');\n            case '{' -> st.push('}');\n            default -> { if (st.isEmpty() || st.pop() != c) return false; }\n        }\n    }\n    return st.isEmpty();\n}"
 },
 "Stacks.nextGreater": {
  "file": "eda/Stacks.java",
  "code": "/** Para cada i, índice do próximo elemento maior à direita (ou -1). Pilha monótona: O(n). */\npublic static int[] nextGreater(int[] a) {\n    int[] res = new int[a.length];\n    Arrays.fill(res, -1);\n    Deque<Integer> st = new ArrayDeque<>(); // índices com valores decrescentes\n    for (int i = 0; i < a.length; i++) {\n        while (!st.isEmpty() && a[st.peek()] < a[i]) res[st.pop()] = i;\n        st.push(i);\n    }\n    return res;\n}"
 },
 "Stacks.MinStack": {
  "file": "eda/Stacks.java",
  "code": "public static final class MinStack {\n    private final Deque<int[]> st = new ArrayDeque<>(); // {valor, mínimo até aqui}\n    public void push(int x) { st.push(new int[]{x, st.isEmpty() ? x : Math.min(x, st.peek()[1])}); }\n    public int pop() { return st.pop()[0]; }\n    public int min() { return st.peek()[1]; } // O(1)\n}"
 },
 "Stacks.largestRectangle": {
  "file": "eda/Stacks.java",
  "code": "/** Maior rectângulo num histograma. Pilha monótona crescente de índices: O(n). */\npublic static int largestRectangle(int[] h) {\n    Deque<Integer> st = new ArrayDeque<>();\n    int best = 0;\n    for (int i = 0; i <= h.length; i++) {\n        int cur = (i == h.length) ? 0 : h[i];            // sentinela final força o esvaziamento\n        while (!st.isEmpty() && h[st.peek()] >= cur) {\n            int height = h[st.pop()];\n            int left = st.isEmpty() ? -1 : st.peek();    // primeira barra à esquerda mais baixa\n            best = Math.max(best, height * (i - left - 1));\n        }\n        st.push(i);\n    }\n    return best;\n}"
 },
 "Strings.kmp": {
  "file": "eda/Strings.java",
  "code": "/** Tabela de prefixo (failure function): pi[i] = maior borda própria de p[0..i]. */\nstatic int[] prefixTable(String p) {\n    int[] pi = new int[p.length()];\n    for (int i = 1, k = 0; i < p.length(); i++) {\n        while (k > 0 && p.charAt(i) != p.charAt(k)) k = pi[k - 1];   // recuar na borda anterior\n        if (p.charAt(i) == p.charAt(k)) k++;\n        pi[i] = k;\n    }\n    return pi;\n}\n/** KMP: primeira ocorrência de pat em text, ou -1. O(n + m): o texto nunca recua. */\npublic static int indexOfKmp(String text, String pat) {\n    if (pat.isEmpty()) return 0;\n    int[] pi = prefixTable(pat);\n    for (int i = 0, k = 0; i < text.length(); i++) {\n        while (k > 0 && text.charAt(i) != pat.charAt(k)) k = pi[k - 1];\n        if (text.charAt(i) == pat.charAt(k)) k++;\n        if (k == pat.length()) return i - k + 1;\n    }\n    return -1;\n}"
 },
 "Strings.rabinKarp": {
  "file": "eda/Strings.java",
  "code": "/** Rabin-Karp com hash rolante; confirma por comparação (hash igual não implica texto igual). */\npublic static int indexOfRabinKarp(String text, String pat) {\n    int n = text.length(), m = pat.length();\n    if (m == 0) return 0;\n    if (m > n) return -1;\n    final long MOD = 1_000_000_007L, B = 257;\n    long pow = 1, hp = 0, ht = 0;\n    for (int i = 0; i < m; i++) {\n        if (i > 0) pow = pow * B % MOD;                      // B^(m-1)\n        hp = (hp * B + pat.charAt(i)) % MOD;\n        ht = (ht * B + text.charAt(i)) % MOD;\n    }\n    for (int i = 0; ; i++) {\n        if (hp == ht && text.regionMatches(i, pat, 0, m)) return i;\n        if (i + m >= n) return -1;\n        ht = ((ht - text.charAt(i) * pow % MOD + MOD) * B + text.charAt(i + m)) % MOD; // janela desliza\n    }\n}"
 },
 "Strings.longestPalindrome": {
  "file": "eda/Strings.java",
  "code": "/** Maior substring palíndroma: expandir a partir de cada centro (2n-1 centros). O(n²). */\npublic static String longestPalindrome(String s) {\n    int start = 0, len = 0;\n    for (int c = 0; c < s.length(); c++) {\n        for (int w = 0; w < 2; w++) {                        // w=0: centro ímpar; w=1: centro par\n            int l = c, r = c + w;\n            while (l >= 0 && r < s.length() && s.charAt(l) == s.charAt(r)) { l--; r++; }\n            if (r - l - 1 > len) { len = r - l - 1; start = l + 1; }\n        }\n    }\n    return s.substring(start, start + len);\n}"
 },
 "Trie.insert": {
  "file": "eda/Trie.java",
  "code": "public void insert(String w) {\n    Node n = root;\n    for (char c : w.toCharArray()) n = n.kids.computeIfAbsent(c, k -> new Node());\n    n.end = true;\n}"
 },
 "Trie.autocomplete": {
  "file": "eda/Trie.java",
  "code": "public List<String> autocomplete(String prefix, int limit) {\n    List<String> out = new ArrayList<>();\n    Node n = find(prefix);\n    if (n != null) collect(n, new StringBuilder(prefix), out, limit);\n    return out;\n}\nprivate void collect(Node n, StringBuilder sb, List<String> out, int limit) {\n    if (out.size() >= limit) return;\n    if (n.end) out.add(sb.toString());\n    for (var e : n.kids.entrySet()) {\n        sb.append(e.getKey());\n        collect(e.getValue(), sb, out, limit);\n        sb.deleteCharAt(sb.length() - 1);   // backtracking\n    }\n}"
 },
 "UnionFind.find": {
  "file": "eda/UnionFind.java",
  "code": "public int find(int x) {\n    while (parent[x] != x) {\n        parent[x] = parent[parent[x]];   // path halving: achata o caminho ao subir\n        x = parent[x];\n    }\n    return x;\n}\npublic boolean union(int a, int b) {\n    int ra = find(a), rb = find(b);\n    if (ra == rb) return false;          // já ligados: aresta redundante (ciclo)\n    if (rank[ra] < rank[rb]) { int t = ra; ra = rb; rb = t; }\n    parent[rb] = ra;                     // a árvore mais baixa pendura na mais alta\n    if (rank[ra] == rank[rb]) rank[ra]++;\n    components--;\n    return true;\n}"
 },
 "WordSearch.find": {
  "file": "eda/WordSearch.java",
  "code": "private static final class Node { Node[] next = new Node[26]; String word; }\n\npublic static List<String> find(char[][] b, String[] words) {\n    Node root = new Node();\n    for (String w : words) {\n        Node n = root;\n        for (char c : w.toCharArray()) {\n            if (n.next[c - 'a'] == null) n.next[c - 'a'] = new Node();\n            n = n.next[c - 'a'];\n        }\n        n.word = w;\n    }\n    List<String> out = new ArrayList<>();\n    for (int r = 0; r < b.length; r++)\n        for (int c = 0; c < b[0].length; c++) dfs(b, r, c, root, out);\n    return out;\n}\nprivate static void dfs(char[][] b, int r, int c, Node parent, List<String> out) {\n    if (r < 0 || c < 0 || r >= b.length || c >= b[0].length) return;\n    char ch = b[r][c];\n    if (ch == '#' || parent.next[ch - 'a'] == null) return;   // visitada ou prefixo inexistente\n    Node n = parent.next[ch - 'a'];\n    if (n.word != null) { out.add(n.word); n.word = null; }   // evitar duplicados\n    b[r][c] = '#';\n    dfs(b, r + 1, c, n, out); dfs(b, r - 1, c, n, out);\n    dfs(b, r, c + 1, n, out); dfs(b, r, c - 1, n, out);\n    b[r][c] = ch;                                              // repor\n}"
 }
}
