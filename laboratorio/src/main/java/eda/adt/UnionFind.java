package eda.adt;

import java.util.Iterator;
import java.util.NoSuchElementException;
import java.util.Objects;

// >>> adt.UnionFind
/**
 * Union-find genérico com união por tamanho e compressão de caminho (path halving).
 *
 * <p>Cada grupo é uma árvore em que cada elemento aponta para o pai e a raiz aponta para si
 * própria. Com as duas optimizações, uma sequência de m operações custa O(m · α(n)), em que α é a
 * inversa da função de Ackermann: na prática, constante. A versão clássica usa {@code int[]};
 * esta usa mapas para aceitar elementos de qualquer tipo.
 *
 * @param <E> tipo dos elementos
 */
public final class UnionFind<E> implements DisjointSetADT<E> {
    private final MapADT<E, E> parent = new ChainedHashMap<>();
    private final MapADT<E, Integer> sizeOfRoot = new ChainedHashMap<>(); // só é fiável para as raízes
    private int sets;

    /** Cria uma partição vazia. */
    public UnionFind() {}

    /** Número total de elementos (não de grupos). */
    @Override public int size() { return parent.size(); }

    @Override public void clear() { parent.clear(); sizeOfRoot.clear(); sets = 0; }

    /** O(1) em média. */
    @Override public boolean contains(Object o) { return parent.containsKey(o); }

    @Override public Iterator<E> iterator() { return parent.keys().iterator(); }

    @Override public boolean makeSet(E e) {
        if (parent.containsKey(Objects.requireNonNull(e, "elemento nulo"))) return false;
        parent.put(e, e);
        sizeOfRoot.put(e, 1);
        sets++;
        return true;
    }

    /** Sobe até à raiz; pelo caminho, liga cada nó visitado ao avô, encurtando o caminho para metade. */
    @Override public E find(E e) {
        E p = parent.get(e);
        if (p == null) throw new NoSuchElementException("elemento desconhecido: " + e);
        while (!p.equals(e)) {
            E grand = parent.get(p);
            parent.put(e, grand);
            e = grand;
            p = parent.get(e);
        }
        return e;
    }

    /** Pendura a árvore mais pequena na maior, o que mantém a altura em O(log n) mesmo sem compressão. */
    @Override public boolean union(E a, E b) {
        E ra = find(a), rb = find(b);
        if (ra.equals(rb)) return false;
        int sa = sizeOfRoot.get(ra), sb = sizeOfRoot.get(rb);
        if (sa < sb) { E t = ra; ra = rb; rb = t; }
        parent.put(rb, ra);
        sizeOfRoot.put(ra, sa + sb);
        sets--;
        return true;
    }

    @Override public int setCount() { return sets; }

    @Override public int setSize(E e) { return sizeOfRoot.get(find(e)); }
}
// <<<
