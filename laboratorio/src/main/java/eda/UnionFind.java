package eda;

public final class UnionFind {
    private final int[] parent, rank;
    private int components;

    public UnionFind(int n) {
        parent = new int[n]; rank = new int[n]; components = n;
        for (int i = 0; i < n; i++) parent[i] = i;
    }

    // >>> UnionFind.find
    public int find(int x) {
        while (parent[x] != x) {
            parent[x] = parent[parent[x]];   // path halving: achata o caminho ao subir
            x = parent[x];
        }
        return x;
    }
    public boolean union(int a, int b) {
        int ra = find(a), rb = find(b);
        if (ra == rb) return false;          // já ligados: aresta redundante (ciclo)
        if (rank[ra] < rank[rb]) { int t = ra; ra = rb; rb = t; }
        parent[rb] = ra;                     // a árvore mais baixa pendura na mais alta
        if (rank[ra] == rank[rb]) rank[ra]++;
        components--;
        return true;
    }
    // <<<
    public int components() { return components; }
}
