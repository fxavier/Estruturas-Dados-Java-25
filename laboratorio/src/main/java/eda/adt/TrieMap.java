package eda.adt;

import java.util.Iterator;
import java.util.Objects;

// >>> adt.TrieMap
/**
 * Trie em que cada nó guarda os filhos num {@link AvlTreeMap} de carácter para nó.
 *
 * <p>O mapa ordenado dá as chaves por ordem alfabética sem ordenar no fim, e só gasta memória
 * com os caracteres que existem (um array de 26 posições por nó seria mais rápido, mas só serve
 * para a-z e desperdiça espaço em nós com poucos filhos). Cada nó guarda quantas chaves passam
 * por ele, o que torna {@link #countWithPrefix(String)} O(L).
 *
 * @param <V> tipo dos valores
 */
public final class TrieMap<V> implements TrieADT<V> {

    private static final class Node<V> {
        final SortedMapADT<Character, Node<V>> kids = AvlTreeMap.natural();
        boolean terminal; // true se aqui termina uma chave (o valor pode ser null)
        V value;
        int count;        // número de chaves que passam por este nó ou terminam nele
    }

    private Node<V> root = new Node<>();

    /** Cria uma trie vazia. */
    public TrieMap() {}

    @Override public int size() { return root.count; }

    @Override public void clear() { root = new Node<>(); }

    /** O(L). */
    @Override public boolean contains(Object o) { return o instanceof String s && containsKey(s); }

    /** O(L). */
    @Override public V put(String key, V value) {
        Node<V> end = node(Objects.requireNonNull(key, "chave nula"));
        if (end != null && end.terminal) { V old = end.value; end.value = value; return old; }
        Node<V> n = root;
        n.count++;
        for (int i = 0; i < key.length(); i++) {
            n = n.kids.computeIfAbsent(key.charAt(i), c -> new Node<>());
            n.count++;
        }
        n.terminal = true;
        n.value = value;
        return null;
    }

    /** O(L). */
    @Override public V get(String key) {
        Node<V> n = node(key);
        return n != null && n.terminal ? n.value : null;
    }

    /** O(L). */
    @Override public boolean containsKey(String key) {
        Node<V> n = node(key);
        return n != null && n.terminal;
    }

    /** O(L): decrementa os contadores ao longo do caminho e corta o primeiro ramo que fique a zero. */
    @Override public V remove(String key) {
        Node<V> end = node(key);
        if (end == null || !end.terminal) return null;
        V old = end.value;
        end.terminal = false;
        end.value = null;
        Node<V> n = root;
        n.count--;
        for (int i = 0; i < key.length(); i++) {
            Node<V> child = n.kids.get(key.charAt(i));
            if (--child.count == 0) { n.kids.remove(key.charAt(i)); break; } // o resto do ramo vai com ele
            n = child;
        }
        return old;
    }

    /** O(L). */
    @Override public boolean startsWith(String prefix) { return countWithPrefix(prefix) > 0; }

    /** O(L). */
    @Override public int countWithPrefix(String prefix) {
        Node<V> n = node(prefix);
        return n == null ? 0 : n.count;
    }

    /** O(L + tamanho do resultado). */
    @Override public ListADT<String> keysWithPrefix(String prefix) {
        ListADT<String> out = new DynamicArrayList<>();
        Node<V> n = node(prefix);
        if (n != null) collect(n, new StringBuilder(prefix), out);
        return out;
    }

    /** O(L). */
    @Override public String longestPrefixOf(String text) {
        Node<V> n = root;
        int best = n.terminal ? 0 : -1;
        for (int i = 0; i < text.length(); i++) {
            n = n.kids.get(text.charAt(i));
            if (n == null) break;
            if (n.terminal) best = i + 1;
        }
        return best < 0 ? null : text.substring(0, best);
    }

    /** Percorre todas as chaves por ordem alfabética, sobre uma cópia. */
    @Override public Iterator<String> iterator() { return keysWithPrefix("").iterator(); }

    /** Devolve o nó onde termina o caminho de {@code s}, ou {@code null} se o caminho não existir. */
    private Node<V> node(String s) {
        Node<V> n = root;
        for (int i = 0; n != null && i < s.length(); i++) n = n.kids.get(s.charAt(i));
        return n;
    }

    /** DFS com um único StringBuilder: acrescenta o carácter ao descer e retira-o ao voltar. */
    private void collect(Node<V> n, StringBuilder path, ListADT<String> out) {
        if (n.terminal) out.add(path.toString());
        for (MapADT.Entry<Character, Node<V>> e : n.kids) {
            path.append(e.key());
            collect(e.value(), path, out);
            path.setLength(path.length() - 1);
        }
    }
}
// <<<
