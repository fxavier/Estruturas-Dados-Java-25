package eda;

import java.util.*;

public final class AdvancedGraphs {
    private AdvancedGraphs() {}

    // >>> AdvancedGraphs.bellmanFord
    /** Bellman-Ford: pesos negativos permitidos. Devolve null se houver ciclo negativo alcançável. O(V·E). */
    public static long[] bellmanFord(int n, int[][] edges, int src) {
        final long INF = Long.MAX_VALUE / 4;
        long[] dist = new long[n];
        Arrays.fill(dist, INF);
        dist[src] = 0;
        for (int round = 0; round < n - 1; round++) {
            boolean changed = false;
            for (int[] e : edges)
                if (dist[e[0]] < INF && dist[e[0]] + e[2] < dist[e[1]]) { dist[e[1]] = dist[e[0]] + e[2]; changed = true; }
            if (!changed) break;                                  // convergiu cedo
        }
        for (int[] e : edges)                                     // n-ésima ronda: ainda melhora => ciclo negativo
            if (dist[e[0]] < INF && dist[e[0]] + e[2] < dist[e[1]]) return null;
        return dist;
    }
    // <<<

    // >>> AdvancedGraphs.prim
    /** Prim: MST crescendo a partir do nó 0 com PriorityQueue. -1 se o grafo não for ligado. */
    public static long prim(List<List<Graphs.Edge>> g) {
        int n = g.size(), taken = 0;
        boolean[] in = new boolean[n];
        PriorityQueue<int[]> pq = new PriorityQueue<>(Comparator.comparingInt(x -> x[0]));
        pq.add(new int[]{0, 0});
        long total = 0;
        while (!pq.isEmpty() && taken < n) {
            int[] cur = pq.poll();
            if (in[cur[1]]) continue;                             // entrada obsoleta
            in[cur[1]] = true; taken++; total += cur[0];
            for (Graphs.Edge e : g.get(cur[1])) if (!in[e.to()]) pq.add(new int[]{e.w(), e.to()});
        }
        return taken == n ? total : -1;
    }
    // <<<

    // >>> AdvancedGraphs.scc
    /** Componentes fortemente ligadas (Tarjan). Devolve comp[v]. Recursivo: para grafos muito profundos usar versão iterativa. */
    public static int[] scc(List<List<Integer>> g) {
        int n = g.size();
        int[] comp = new int[n], low = new int[n], idx = new int[n];
        Arrays.fill(idx, -1); Arrays.fill(comp, -1);
        Deque<Integer> st = new ArrayDeque<>();
        boolean[] on = new boolean[n];
        int[] counter = {0, 0};                                   // {próximo índice, próximo id de componente}
        for (int v = 0; v < n; v++) if (idx[v] < 0) tarjan(v, g, idx, low, comp, st, on, counter);
        return comp;
    }
    private static void tarjan(int v, List<List<Integer>> g, int[] idx, int[] low, int[] comp, Deque<Integer> st, boolean[] on, int[] c) {
        idx[v] = low[v] = c[0]++;
        st.push(v); on[v] = true;
        for (int w : g.get(v)) {
            if (idx[w] < 0) { tarjan(w, g, idx, low, comp, st, on, c); low[v] = Math.min(low[v], low[w]); }
            else if (on[w]) low[v] = Math.min(low[v], idx[w]);    // aresta para trás dentro da pilha
        }
        if (low[v] == idx[v]) {                                   // v é raiz de uma componente
            int w;
            do { w = st.pop(); on[w] = false; comp[w] = c[1]; } while (w != v);
            c[1]++;
        }
    }
    // <<<
}
