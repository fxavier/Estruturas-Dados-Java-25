package eda.adt;

import java.util.Iterator;
import java.util.NoSuchElementException;
import java.util.Objects;

// >>> adt.ChainedHashMap
/**
 * Tabela de hash com encadeamento: cada posição da tabela é uma lista ligada de entradas.
 *
 * <p>{@code put}, {@code get} e {@code remove} são O(1) em média, desde que {@code hashCode}
 * espalhe bem as chaves; no pior caso (tudo no mesmo bucket) são O(n). A capacidade é sempre
 * potência de 2 e duplica quando o factor de carga passa de 0,75. A ordem de iteração não é
 * especificada e muda com os redimensionamentos.
 *
 * <p>As chaves têm de ter {@code equals} e {@code hashCode} coerentes e não devem mudar enquanto
 * estiverem no mapa.
 *
 * @param <K> tipo das chaves
 * @param <V> tipo dos valores
 */
public final class ChainedHashMap<K, V> implements MapADT<K, V> {
    private static final float LOAD_FACTOR = 0.75f;

    private static final class Node<K, V> {
        final K key;
        final int hash; // guardado para o resize não voltar a chamar hashCode()
        V value;
        Node<K, V> next;

        Node(K key, int hash, V value, Node<K, V> next) { this.key = key; this.hash = hash; this.value = value; this.next = next; }
    }

    private Node<K, V>[] table = newTable(16);
    private int size;

    /** Cria um mapa vazio com 16 buckets. */
    public ChainedHashMap() {}

    @Override public int size() { return size; }

    @Override public void clear() { table = newTable(16); size = 0; }

    /** O(1) em média. */
    @Override public V put(K key, V value) {
        int h = hash(Objects.requireNonNull(key, "chave nula"));
        Node<K, V> n = find(key, h);
        if (n != null) { V old = n.value; n.value = value; return old; }
        int i = h & (table.length - 1);
        table[i] = new Node<>(key, h, value, table[i]); // insere à cabeça da cadeia
        if (++size > table.length * LOAD_FACTOR) resize();
        return null;
    }

    /** O(1) em média. */
    @Override public V get(Object key) {
        Node<K, V> n = key == null ? null : find(key, hash(key));
        return n == null ? null : n.value;
    }

    /** O(1) em média. */
    @Override public boolean containsKey(Object key) { return key != null && find(key, hash(key)) != null; }

    /** O(1) em média. */
    @Override public V remove(Object key) {
        if (key == null) return null;
        int h = hash(key), i = h & (table.length - 1);
        for (Node<K, V> n = table[i], prev = null; n != null; prev = n, n = n.next) {
            if (n.hash == h && n.key.equals(key)) {
                if (prev == null) table[i] = n.next; else prev.next = n.next;
                size--;
                return n.value;
            }
        }
        return null;
    }

    @Override public Iterator<Entry<K, V>> iterator() {
        return new Iterator<>() {
            private int bucket = -1;
            private Node<K, V> next = advance(null);

            /** Passa ao nó seguinte: o resto da cadeia actual ou o primeiro nó do próximo bucket ocupado. */
            private Node<K, V> advance(Node<K, V> n) {
                if (n != null && n.next != null) return n.next;
                while (++bucket < table.length) if (table[bucket] != null) return table[bucket];
                return null;
            }

            @Override public boolean hasNext() { return next != null; }

            @Override public Entry<K, V> next() {
                if (next == null) throw new NoSuchElementException();
                Node<K, V> n = next;
                next = advance(n);
                return new Entry<>(n.key, n.value);
            }
        };
    }

    /** Mistura os bits altos nos baixos, porque o índice só usa os bits baixos do hash. */
    private static int hash(Object key) {
        int h = key.hashCode();
        return h ^ (h >>> 16);
    }

    private Node<K, V> find(Object key, int h) {
        for (Node<K, V> n = table[h & (table.length - 1)]; n != null; n = n.next)
            if (n.hash == h && n.key.equals(key)) return n; // compara o hash primeiro: é mais barato que equals
        return null;
    }

    /** Duplica a tabela e redistribui os nós existentes, sem criar nós novos. */
    private void resize() {
        Node<K, V>[] old = table;
        table = newTable(old.length << 1);
        for (Node<K, V> head : old) {
            for (Node<K, V> n = head, nx; n != null; n = nx) {
                nx = n.next;
                int i = n.hash & (table.length - 1);
                n.next = table[i];
                table[i] = n;
            }
        }
    }

    @SuppressWarnings("unchecked") // arrays de tipos genéricos não se podem criar directamente
    private static <K, V> Node<K, V>[] newTable(int capacity) { return (Node<K, V>[]) new Node<?, ?>[capacity]; }
}
// <<<
