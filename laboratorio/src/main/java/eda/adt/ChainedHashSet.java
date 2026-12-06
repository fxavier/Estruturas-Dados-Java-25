package eda.adt;

import java.util.Iterator;

// >>> adt.ChainedHashSet
/**
 * Conjunto sobre um {@link ChainedHashMap}: os elementos são as chaves e o valor é ignorado
 * (é assim que {@code java.util.HashSet} está feito). {@code add}, {@code remove} e
 * {@code contains} são O(1) em média.
 *
 * @param <E> tipo dos elementos
 */
public final class ChainedHashSet<E> implements SetADT<E> {
    private final ChainedHashMap<E, Boolean> map = new ChainedHashMap<>();

    /** Cria um conjunto vazio. */
    public ChainedHashSet() {}

    @Override public int size() { return map.size(); }
    @Override public void clear() { map.clear(); }
    @Override public boolean add(E e) { return map.put(e, Boolean.TRUE) == null; }
    @Override public boolean remove(Object o) { return map.remove(o) != null; }
    @Override public boolean contains(Object o) { return map.containsKey(o); }

    @Override public Iterator<E> iterator() {
        Iterator<MapADT.Entry<E, Boolean>> it = map.iterator();
        return new Iterator<>() {
            @Override public boolean hasNext() { return it.hasNext(); }
            @Override public E next() { return it.next().key(); }
        };
    }

    /**
     * União: os elementos que estão em {@code a} ou em {@code b}.
     *
     * <p>Método genérico com wildcards: os argumentos são produtores ({@code ? extends T}), pelo
     * que se pode unir um {@code SetADT<Integer>} com um {@code SetADT<Double>} num
     * {@code SetADT<Number>}.
     *
     * @param a   primeiro conjunto
     * @param b   segundo conjunto
     * @param <T> tipo dos elementos do resultado
     * @return conjunto novo; os argumentos não são alterados
     */
    public static <T> SetADT<T> union(Iterable<? extends T> a, Iterable<? extends T> b) {
        var out = new ChainedHashSet<T>();
        for (T t : a) out.add(t);
        for (T t : b) out.add(t);
        return out;
    }

    /**
     * Intersecção: os elementos de {@code a} que também estão em {@code b}. O(|a|) em média.
     *
     * @param a   conjunto percorrido
     * @param b   conjunto consultado; só é preciso saber perguntar-lhe {@code contains}
     * @param <T> tipo dos elementos do resultado
     * @return conjunto novo
     */
    public static <T> SetADT<T> intersection(Iterable<? extends T> a, Container<?> b) {
        var out = new ChainedHashSet<T>();
        for (T t : a) if (b.contains(t)) out.add(t);
        return out;
    }

    /**
     * Diferença: os elementos de {@code a} que não estão em {@code b}.
     *
     * @param a   conjunto percorrido
     * @param b   conjunto consultado
     * @param <T> tipo dos elementos do resultado
     * @return conjunto novo
     */
    public static <T> SetADT<T> difference(Iterable<? extends T> a, Container<?> b) {
        var out = new ChainedHashSet<T>();
        for (T t : a) if (!b.contains(t)) out.add(t);
        return out;
    }
}
// <<<
