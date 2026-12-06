package eda.adt;

import java.util.Comparator;
import java.util.Iterator;
import java.util.NoSuchElementException;
import java.util.Objects;

// >>> adt.AvlTreeMap
/**
 * Mapa ordenado sobre uma árvore AVL: árvore binária de pesquisa em que as alturas das duas
 * subárvores de qualquer nó diferem no máximo 1, o que garante altura O(log n).
 *
 * <p>{@code put}, {@code get}, {@code remove} e as consultas de vizinhança são O(log n) no pior
 * caso. As chaves são comparadas só com o comparador, nunca com {@code equals}.
 *
 * @param <K> tipo das chaves
 * @param <V> tipo dos valores
 */
public final class AvlTreeMap<K, V> implements SortedMapADT<K, V> {

    private static final class Node<K, V> {
        K key;
        V value;
        Node<K, V> left, right;
        int height = 1;

        Node(K key, V value) { this.key = key; this.value = value; }
    }

    private final Comparator<? super K> cmp;
    private Node<K, V> root;
    private int size;

    /**
     * Cria um mapa vazio ordenado pelo comparador dado.
     *
     * @param cmp ordem total das chaves
     */
    public AvlTreeMap(Comparator<? super K> cmp) { this.cmp = Objects.requireNonNull(cmp); }

    /**
     * Cria um mapa vazio ordenado pela ordem natural das chaves.
     *
     * @param <K> tipo das chaves, que têm de ser comparáveis entre si
     * @param <V> tipo dos valores
     * @return o novo mapa
     */
    public static <K extends Comparable<? super K>, V> AvlTreeMap<K, V> natural() {
        return new AvlTreeMap<>(Comparator.<K>naturalOrder());
    }

    @Override public int size() { return size; }

    @Override public void clear() { root = null; size = 0; }

    /**
     * Devolve a altura da árvore (0 se vazia). Com n chaves nunca passa de cerca de 1,44 · log₂ n.
     *
     * @return número de níveis
     */
    public int height() { return height(root); }

    /** O(log n). */
    @Override public V put(K key, V value) {
        Node<K, V> n = find(Objects.requireNonNull(key, "chave nula"));
        if (n != null) { V old = n.value; n.value = value; return old; }
        root = insert(root, key, value);
        size++;
        return null;
    }

    /** O(log n). */
    @Override public V get(Object key) {
        Node<K, V> n = key == null ? null : find(cast(key));
        return n == null ? null : n.value;
    }

    /** O(log n). */
    @Override public boolean containsKey(Object key) { return key != null && find(cast(key)) != null; }

    /** O(log n). */
    @Override public V remove(Object key) {
        if (key == null) return null;
        K k = cast(key);
        Node<K, V> n = find(k);
        if (n == null) return null;
        V old = n.value; // lido antes: delete pode copiar o sucessor para dentro deste nó
        root = delete(root, k);
        size--;
        return old;
    }

    @Override public K firstKey() {
        if (root == null) throw new NoSuchElementException("mapa vazio");
        return min(root).key;
    }

    @Override public K lastKey() {
        if (root == null) throw new NoSuchElementException("mapa vazio");
        Node<K, V> n = root;
        while (n.right != null) n = n.right;
        return n.key;
    }

    @Override public K floorKey(K key) { return neighbor(key, false, false); }
    @Override public K ceilingKey(K key) { return neighbor(key, true, false); }
    @Override public K lowerKey(K key) { return neighbor(key, false, true); }
    @Override public K higherKey(K key) { return neighbor(key, true, true); }

    /**
     * O(log n): desce a árvore lembrando a melhor candidata vista até ao momento.
     * {@code up} procura para cima (ceiling/higher); {@code strict} exclui a própria chave.
     */
    private K neighbor(K key, boolean up, boolean strict) {
        K best = null;
        for (Node<K, V> n = root; n != null; ) {
            int c = cmp.compare(key, n.key);
            if (c == 0 && !strict) return n.key;
            boolean candidate = up ? c < 0 : c > 0; // n.key está do lado certo de key
            if (candidate) best = n.key;
            n = (up ? c < 0 : c <= 0) ? n.left : n.right;
        }
        return best;
    }

    /** Percurso em ordem, iterativo, com uma pilha explícita: O(altura) de memória. */
    @Override public Iterator<Entry<K, V>> iterator() {
        return new Iterator<>() {
            private final StackADT<Node<K, V>> stack = new ArrayStack<>();
            { pushLeft(root); }

            private void pushLeft(Node<K, V> n) { for (; n != null; n = n.left) stack.push(n); }

            @Override public boolean hasNext() { return !stack.isEmpty(); }

            @Override public Entry<K, V> next() {
                Node<K, V> n = stack.pop(); // lança NoSuchElementException se não houver mais
                pushLeft(n.right);
                return new Entry<>(n.key, n.value);
            }
        };
    }

    @SuppressWarnings("unchecked") // como em TreeMap: uma chave de tipo errado dá ClassCastException ao comparar
    private K cast(Object key) { return (K) key; }

    private Node<K, V> find(K key) {
        Node<K, V> n = root;
        while (n != null) {
            int c = cmp.compare(key, n.key);
            if (c == 0) return n;
            n = c < 0 ? n.left : n.right;
        }
        return null;
    }

    private Node<K, V> insert(Node<K, V> n, K key, V value) {
        if (n == null) return new Node<>(key, value);
        if (cmp.compare(key, n.key) < 0) n.left = insert(n.left, key, value);
        else n.right = insert(n.right, key, value);
        return rebalance(n);
    }

    private Node<K, V> delete(Node<K, V> n, K key) {
        int c = cmp.compare(key, n.key);
        if (c < 0) n.left = delete(n.left, key);
        else if (c > 0) n.right = delete(n.right, key);
        else {
            if (n.left == null) return n.right;  // zero ou um filho: o filho sobe
            if (n.right == null) return n.left;
            Node<K, V> s = min(n.right);          // dois filhos: copiar o sucessor e apagá-lo à direita
            n.key = s.key; n.value = s.value;
            n.right = delete(n.right, s.key);
        }
        return rebalance(n);
    }

    private Node<K, V> min(Node<K, V> n) {
        while (n.left != null) n = n.left;
        return n;
    }

    private static int height(Node<?, ?> n) { return n == null ? 0 : n.height; }

    private static int balance(Node<?, ?> n) { return height(n.left) - height(n.right); }

    private static void update(Node<?, ?> n) { n.height = 1 + Math.max(height(n.left), height(n.right)); }

    /** Repõe a invariante AVL neste nó; os quatro casos resolvem-se com uma ou duas rotações. */
    private Node<K, V> rebalance(Node<K, V> n) {
        update(n);
        int b = balance(n);
        if (b > 1) {
            if (balance(n.left) < 0) n.left = rotateLeft(n.left);    // caso esquerda-direita
            return rotateRight(n);
        }
        if (b < -1) {
            if (balance(n.right) > 0) n.right = rotateRight(n.right); // caso direita-esquerda
            return rotateLeft(n);
        }
        return n;
    }

    private Node<K, V> rotateRight(Node<K, V> y) {
        Node<K, V> x = y.left;
        y.left = x.right; x.right = y;
        update(y); update(x);
        return x;
    }

    private Node<K, V> rotateLeft(Node<K, V> x) {
        Node<K, V> y = x.right;
        x.right = y.left; y.left = x;
        update(x); update(y);
        return y;
    }
}
// <<<
