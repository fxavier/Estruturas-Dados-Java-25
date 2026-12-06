package eda;

import java.util.*;

public final class Graphs {
    private Graphs() {}
    public record Edge(int to, int w) {}

    // >>> Graphs.bfs
    /** Caminho mais curto em nº de arestas (grafo não pesado). O(V+E). */
    public static int[] bfsDistances(List<List<Integer>> g, int src) {
        int[] dist = new int[g.size()];
        Arrays.fill(dist, -1);
        Deque<Integer> q = new ArrayDeque<>();
        dist[src] = 0; q.add(src);
        while (!q.isEmpty()) {
            int u = q.poll();
            for (int v : g.get(u)) if (dist[v] < 0) {   // marcar ao enfileirar, não ao desenfileirar
                dist[v] = dist[u] + 1;
                q.add(v);
            }
        }
        return dist;
    }
    // <<<

    // >>> Graphs.dijkstra
    /** Dijkstra com PriorityQueue e "lazy deletion". Pesos >= 0. O((V+E) log V). */
    public static long[] dijkstra(List<List<Edge>> g, int src) {
        long[] dist = new long[g.size()];
        Arrays.fill(dist, Long.MAX_VALUE);
        dist[src] = 0;
        PriorityQueue<long[]> pq = new PriorityQueue<>(Comparator.comparingLong(x -> x[0]));
        pq.add(new long[]{0, src});
        while (!pq.isEmpty()) {
            long[] cur = pq.poll();
            int u = (int) cur[1];
            if (cur[0] > dist[u]) continue;              // entrada obsoleta: já há melhor
            for (Edge e : g.get(u)) {
                long nd = cur[0] + e.w();
                if (nd < dist[e.to()]) { dist[e.to()] = nd; pq.add(new long[]{nd, e.to()}); }
            }
        }
        return dist;
    }
    // <<<

    // >>> Graphs.topo
    /** Ordenação topológica (Kahn). Devolve lista vazia se houver ciclo. O(V+E). */
    public static List<Integer> topoSort(int n, int[][] edges) {
        List<List<Integer>> g = new ArrayList<>();
        for (int i = 0; i < n; i++) g.add(new ArrayList<>());
        int[] indeg = new int[n];
        for (int[] e : edges) { g.get(e[0]).add(e[1]); indeg[e[1]]++; }
        Deque<Integer> q = new ArrayDeque<>();
        for (int i = 0; i < n; i++) if (indeg[i] == 0) q.add(i);
        List<Integer> order = new ArrayList<>();
        while (!q.isEmpty()) {
            int u = q.poll();
            order.add(u);
            for (int v : g.get(u)) if (--indeg[v] == 0) q.add(v);
        }
        return order.size() == n ? order : List.of();   // sobraram nós => ciclo
    }
    // <<<

    // >>> Graphs.numIslands
    /** Componentes ligadas numa grelha. DFS iterativa para não rebentar a pilha. */
    public static int numIslands(char[][] grid) {
        int rows = grid.length, cols = grid[0].length, count = 0;
        int[][] dirs = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
        for (int r = 0; r < rows; r++) for (int c = 0; c < cols; c++) {
            if (grid[r][c] != '1') continue;
            count++;
            Deque<int[]> st = new ArrayDeque<>();
            st.push(new int[]{r, c}); grid[r][c] = '0';
            while (!st.isEmpty()) {
                int[] p = st.pop();
                for (int[] d : dirs) {
                    int nr = p[0] + d[0], nc = p[1] + d[1];
                    if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] == '1') {
                        grid[nr][nc] = '0'; st.push(new int[]{nr, nc});
                    }
                }
            }
        }
        return count;
    }
    // <<<

    // >>> Graphs.networkDelay
    /** Tempo para o sinal chegar a todos os nós (Dijkstra); -1 se algum for inalcançável. Nós 1..n. */
    public static int networkDelay(int[][] times, int n, int k) {
        List<List<Edge>> g = new ArrayList<>();
        for (int i = 0; i <= n; i++) g.add(new ArrayList<>());
        for (int[] t : times) g.get(t[0]).add(new Edge(t[1], t[2]));
        long[] dist = dijkstra(g, k);
        long worst = 0;
        for (int i = 1; i <= n; i++) {
            if (dist[i] == Long.MAX_VALUE) return -1;
            worst = Math.max(worst, dist[i]);
        }
        return (int) worst;
    }
    // <<<

    // >>> Graphs.redundantConnection
    /** A aresta que fecha o primeiro ciclo (grafo que seria uma árvore + 1 aresta). Union-Find. */
    public static int[] redundantConnection(int[][] edges) {
        UnionFind uf = new UnionFind(edges.length + 1);
        for (int[] e : edges) if (!uf.union(e[0], e[1])) return e;   // já ligados => esta aresta fecha o ciclo
        return new int[0];
    }
    // <<<

    // >>> Graphs.kruskal
    /** Peso da árvore de cobertura mínima (Kruskal): ordenar arestas + Union-Find. O(E log E). */
    public static long kruskal(int n, int[][] edges) {
        int[][] sorted = edges.clone();
        Arrays.sort(sorted, Comparator.comparingInt(e -> e[2]));
        UnionFind uf = new UnionFind(n);
        long total = 0;
        int used = 0;
        for (int[] e : sorted) {
            if (uf.union(e[0], e[1])) { total += e[2]; if (++used == n - 1) break; }
        }
        return used == n - 1 ? total : -1;                  // -1: grafo não ligado
    }
    // <<<
}
