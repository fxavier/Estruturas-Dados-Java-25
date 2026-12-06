package eda.adt;

import java.util.Iterator;
import java.util.NoSuchElementException;
import java.util.Objects;

// >>> adt.AdjacencyGraph
/**
 * Grafo por listas de adjacência, guardadas num mapa de mapas: {@code vértice → (vizinho → peso)}.
 *
 * <p>Ocupa O(V + E). {@code addEdge}, {@code removeEdge} e {@code hasEdge} são O(1) em média;
 * {@code removeVertex} é O(V), porque tem de apagar as arestas que chegam ao vértice.
 *
 * @param <V> tipo dos vértices
 */
public final class AdjacencyGraph<V> implements GraphADT<V> {
    private final MapADT<V, MapADT<V, Double>> adj = new ChainedHashMap<>();
    private final boolean directed;
    private int edges;

    private AdjacencyGraph(boolean directed) { this.directed = directed; }

    /**
     * Cria um grafo dirigido vazio.
     *
     * @param <T> tipo dos vértices
     * @return o novo grafo
     */
    public static <T> AdjacencyGraph<T> directed() { return new AdjacencyGraph<>(true); }

    /**
     * Cria um grafo não dirigido vazio.
     *
     * @param <T> tipo dos vértices
     * @return o novo grafo
     */
    public static <T> AdjacencyGraph<T> undirected() { return new AdjacencyGraph<>(false); }

    @Override public boolean isDirected() { return directed; }

    /** Número de vértices. */
    @Override public int size() { return adj.size(); }

    @Override public void clear() { adj.clear(); edges = 0; }

    /** O(1) em média: redefine a pesquisa linear de {@link Container}. */
    @Override public boolean contains(Object v) { return adj.containsKey(v); }

    @Override public int edgeCount() { return edges; }

    @Override public boolean addVertex(V v) {
        if (adj.containsKey(Objects.requireNonNull(v, "vértice nulo"))) return false;
        adj.put(v, new ChainedHashMap<>());
        return true;
    }

    @Override public void addEdge(V from, V to, double weight) {
        addVertex(from);
        addVertex(to);
        boolean isNew = !adj.get(from).containsKey(to);
        adj.get(from).put(to, weight);
        if (!directed) adj.get(to).put(from, weight);
        if (isNew) edges++;
    }

    @Override public boolean removeEdge(V from, V to) {
        if (!hasEdge(from, to)) return false;
        adj.get(from).remove(to);
        if (!directed) adj.get(to).remove(from);
        edges--;
        return true;
    }

    @Override public boolean removeVertex(V v) {
        MapADT<V, Double> out = adj.get(v);
        if (out == null) return false;
        edges -= out.size(); // as que saem de v (num grafo não dirigido, todas as de v)
        adj.remove(v);
        for (MapADT.Entry<V, MapADT<V, Double>> e : adj)
            if (e.value().remove(v) != null && directed) edges--; // as que chegam a v
        return true;
    }

    @Override public boolean hasEdge(V from, V to) {
        MapADT<V, Double> out = adj.get(from);
        return out != null && out.containsKey(to);
    }

    @Override public double weight(V from, V to) {
        if (!hasEdge(from, to)) throw new NoSuchElementException("aresta inexistente: " + from + " → " + to);
        return adj.get(from).get(to);
    }

    @Override public Iterable<V> neighbors(V v) {
        MapADT<V, Double> out = adj.get(v);
        if (out == null) throw new NoSuchElementException("vértice inexistente: " + v);
        return out.keys();
    }

    @Override public Iterator<V> iterator() { return adj.keys().iterator(); }
}
// <<<
