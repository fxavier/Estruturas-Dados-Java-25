package eda.adt;

import java.util.Comparator;
import java.util.NoSuchElementException;

// >>> adt.GraphADT
/**
 * Grafo com pesos nas arestas. Os vértices são valores de qualquer tipo com {@code equals} e
 * {@code hashCode} coerentes; iterar o grafo percorre os vértices.
 *
 * <p>As travessias são métodos por omissão: estão escritas uma única vez sobre
 * {@link #neighbors(Object)} e servem a qualquer representação (lista ou matriz de adjacência).
 *
 * @param <V> tipo dos vértices
 */
public interface GraphADT<V> extends Container<V> {

    /**
     * Indica se as arestas têm sentido.
     *
     * @return {@code true} se o grafo for dirigido
     */
    boolean isDirected();

    /**
     * Acrescenta um vértice isolado.
     *
     * @param v vértice; não pode ser {@code null}
     * @return {@code true} se o vértice ainda não existia
     */
    boolean addVertex(V v);

    /**
     * Acrescenta (ou actualiza o peso de) uma aresta. Os vértices são criados se não existirem;
     * num grafo não dirigido a aresta fica nos dois sentidos.
     *
     * @param from   origem
     * @param to     destino
     * @param weight peso da aresta
     */
    void addEdge(V from, V to, double weight);

    /**
     * Acrescenta uma aresta de peso 1.
     *
     * @param from origem
     * @param to   destino
     */
    default void addEdge(V from, V to) { addEdge(from, to, 1.0); }

    /**
     * Remove uma aresta.
     *
     * @param from origem
     * @param to   destino
     * @return {@code true} se a aresta existia
     */
    boolean removeEdge(V from, V to);

    /**
     * Remove um vértice e todas as arestas que nele começam ou terminam.
     *
     * @param v vértice a remover
     * @return {@code true} se o vértice existia
     */
    boolean removeVertex(V v);

    /**
     * Indica se existe a aresta {@code from → to}.
     *
     * @param from origem
     * @param to   destino
     * @return {@code true} se existir
     */
    boolean hasEdge(V from, V to);

    /**
     * Devolve o peso de uma aresta.
     *
     * @param from origem
     * @param to   destino
     * @return o peso
     * @throws NoSuchElementException se a aresta não existir
     */
    double weight(V from, V to);

    /**
     * Devolve os vértices alcançáveis a partir de {@code v} por uma única aresta.
     *
     * @param v vértice de partida
     * @return os vizinhos de {@code v}
     * @throws NoSuchElementException se o vértice não existir
     */
    Iterable<V> neighbors(V v);

    /**
     * Devolve o número de arestas (num grafo não dirigido, cada aresta conta uma vez).
     *
     * @return número de arestas
     */
    int edgeCount();

    /**
     * Pesquisa em largura: visita os vértices alcançáveis por camadas de distância crescente.
     * O(V + E).
     *
     * @param start vértice de partida
     * @return os vértices alcançáveis, pela ordem de visita
     * @throws NoSuchElementException se o vértice não existir
     */
    default ListADT<V> bfs(V start) {
        ListADT<V> order = new DynamicArrayList<>();
        SetADT<V> seen = new ChainedHashSet<>();
        QueueADT<V> queue = new RingQueue<>();
        neighbors(start); // valida o vértice de partida
        seen.add(start);
        queue.enqueue(start);
        while (!queue.isEmpty()) {
            V u = queue.dequeue();
            order.add(u);
            for (V w : neighbors(u)) if (seen.add(w)) queue.enqueue(w); // marcar ao enfileirar, não ao visitar
        }
        return order;
    }

    /**
     * Pesquisa em profundidade, iterativa (não rebenta a pilha da JVM em grafos fundos). O(V + E).
     *
     * @param start vértice de partida
     * @return os vértices alcançáveis, pela ordem de visita
     * @throws NoSuchElementException se o vértice não existir
     */
    default ListADT<V> dfs(V start) {
        ListADT<V> order = new DynamicArrayList<>();
        SetADT<V> seen = new ChainedHashSet<>();
        StackADT<V> stack = new ArrayStack<>();
        neighbors(start); // valida o vértice de partida
        stack.push(start);
        while (!stack.isEmpty()) {
            V u = stack.pop();
            if (!seen.add(u)) continue; // um vértice pode estar na pilha mais de uma vez
            order.add(u);
            for (V w : neighbors(u)) if (!seen.contains(w)) stack.push(w);
        }
        return order;
    }

    /**
     * Devolve o grau de saída de um vértice: o número de arestas que dele partem.
     *
     * @param v vértice
     * @return número de vizinhos
     * @throws NoSuchElementException se o vértice não existir
     */
    default int degree(V v) {
        int d = 0;
        for (V ignored : neighbors(v)) d++;
        return d;
    }

    /**
     * Indica se existe um caminho de {@code from} até {@code to}. O(V + E).
     *
     * @param from origem
     * @param to   destino
     * @return {@code true} se {@code to} for alcançável (um vértice alcança-se a si próprio)
     * @throws NoSuchElementException se algum dos vértices não existir
     */
    default boolean hasPath(V from, V to) {
        neighbors(to); // valida o destino
        return bfs(from).contains(to);
    }

    /**
     * Devolve o custo do caminho mais barato entre dois vértices, somando os pesos das arestas
     * (algoritmo de Dijkstra, O((V + E) log V)).
     *
     * @param from origem
     * @param to   destino
     * @return o custo mínimo, ou {@link Double#POSITIVE_INFINITY} se não houver caminho
     * @throws NoSuchElementException se algum dos vértices não existir
     * @throws IllegalStateException  se for encontrada uma aresta de peso negativo
     */
    default double distance(V from, V to) {
        neighbors(to);
        MapADT<V, Double> dist = new ChainedHashMap<>();
        dijkstra(from, dist);
        return dist.getOrDefault(to, Double.POSITIVE_INFINITY);
    }

    /**
     * Devolve o caminho mais barato entre dois vértices (algoritmo de Dijkstra).
     *
     * @param from origem
     * @param to   destino
     * @return os vértices do caminho, de {@code from} a {@code to} inclusive; lista vazia se não
     *         houver caminho
     * @throws NoSuchElementException se algum dos vértices não existir
     * @throws IllegalStateException  se for encontrada uma aresta de peso negativo
     */
    default ListADT<V> shortestPath(V from, V to) {
        neighbors(to);
        MapADT<V, Double> dist = new ChainedHashMap<>();
        MapADT<V, V> prev = dijkstra(from, dist);
        ListADT<V> path = new DynamicArrayList<>();
        if (!dist.containsKey(to)) return path;
        for (V v = to; v != null; v = prev.get(v)) path.add(v); // do destino para trás; a origem não tem anterior
        Algorithms.reverse(path);
        return path;
    }

    /**
     * Devolve uma ordenação topológica: uma ordem dos vértices em que cada aresta vai de um
     * vértice anterior para um posterior (algoritmo de Kahn, O(V + E)).
     *
     * @return os vértices por uma ordem compatível com todas as arestas
     * @throws UnsupportedOperationException se o grafo não for dirigido
     * @throws IllegalStateException         se o grafo tiver um ciclo (não existe tal ordem)
     */
    default ListADT<V> topologicalOrder() {
        if (!isDirected()) throw new UnsupportedOperationException("só para grafos dirigidos");
        ListADT<V> order = kahn();
        if (order.size() < size()) throw new IllegalStateException("o grafo tem um ciclo");
        return order;
    }

    /**
     * Indica se o grafo tem algum ciclo.
     *
     * <p>Dirigido: tem ciclo se o algoritmo de Kahn não conseguir ordenar todos os vértices.
     * Não dirigido: uma floresta com V vértices e C componentes tem exactamente V − C arestas;
     * qualquer aresta a mais fecha um ciclo.
     *
     * @return {@code true} se existir pelo menos um ciclo
     */
    default boolean hasCycle() {
        return isDirected() ? kahn().size() < size() : edgeCount() > size() - componentCount();
    }

    /**
     * Conta as componentes conexas de um grafo não dirigido, com um {@link UnionFind}.
     *
     * @return número de grupos de vértices ligados entre si
     * @throws UnsupportedOperationException se o grafo for dirigido
     */
    default int componentCount() {
        if (isDirected()) throw new UnsupportedOperationException("só para grafos não dirigidos");
        DisjointSetADT<V> sets = new UnionFind<>();
        for (V v : this) sets.makeSet(v);
        for (V v : this) for (V w : neighbors(v)) sets.union(v, w);
        return sets.setCount();
    }

    /**
     * Dijkstra a partir de {@code from}: preenche {@code dist} com o custo mínimo até cada vértice
     * alcançável e devolve, para cada um, o vértice anterior no caminho mais barato.
     */
    private MapADT<V, V> dijkstra(V from, MapADT<V, Double> dist) {
        neighbors(from); // valida a origem
        MapADT<V, V> prev = new ChainedHashMap<>();
        PriorityQueueADT<MapADT.Entry<V, Double>> frontier =
            new BinaryHeap<>(Comparator.comparingDouble(MapADT.Entry<V, Double>::value));
        dist.put(from, 0.0);
        frontier.offer(new MapADT.Entry<>(from, 0.0));
        while (!frontier.isEmpty()) {
            MapADT.Entry<V, Double> top = frontier.poll();
            V u = top.key();
            if (top.value() > dist.get(u)) continue; // entrada desactualizada: já se chegou a u por menos
            for (V w : neighbors(u)) {
                double weight = weight(u, w);
                if (weight < 0) throw new IllegalStateException("Dijkstra não admite pesos negativos: " + u + " → " + w);
                double candidate = top.value() + weight;
                if (candidate < dist.getOrDefault(w, Double.POSITIVE_INFINITY)) {
                    dist.put(w, candidate);
                    prev.put(w, u);
                    frontier.offer(new MapADT.Entry<>(w, candidate));
                }
            }
        }
        return prev;
    }

    /** Algoritmo de Kahn: retira repetidamente um vértice sem arestas de entrada. Com ciclo, a lista fica incompleta. */
    private ListADT<V> kahn() {
        MapADT<V, Integer> indegree = new ChainedHashMap<>();
        for (V v : this) indegree.put(v, 0);
        for (V v : this) for (V w : neighbors(v)) indegree.put(w, indegree.get(w) + 1);
        QueueADT<V> ready = new RingQueue<>();
        for (V v : this) if (indegree.get(v) == 0) ready.enqueue(v);
        ListADT<V> order = new DynamicArrayList<>();
        while (!ready.isEmpty()) {
            V u = ready.dequeue();
            order.add(u);
            for (V w : neighbors(u)) {
                int d = indegree.get(w) - 1;
                indegree.put(w, d);
                if (d == 0) ready.enqueue(w);
            }
        }
        return order;
    }
}
// <<<
