package eda.adt;

import java.util.Comparator;
import java.util.Iterator;
import java.util.NoSuchElementException;
import java.util.Objects;
import java.util.function.Consumer;

// >>> adt.BinarySearchTree
/**
 * Árvore binária de pesquisa simples, sem reequilíbrio: implementa todas as operações de
 * {@link TreeADT} em O(altura).
 *
 * <p>Se os elementos chegarem por ordem aleatória, a altura esperada é O(log n). Se chegarem já
 * ordenados, a árvore degenera numa lista e tudo passa a O(n); a inserção e a remoção são
 * recursivas, pelo que uma árvore muito degenerada pode esgotar a pilha da JVM. A subclasse
 * {@link AvlTree} resolve as duas coisas redefinindo um único método, {@link #rebalance(Node)}.
 *
 * @param <E> tipo dos elementos
 */
public class BinarySearchTree<E> implements TreeADT<E> {

    /**
     * Nó da árvore. Guarda a sua altura para {@link #height()} ser O(1) e para as subclasses
     * poderem reequilibrar sem a recalcular.
     *
     * @param <E> tipo do elemento
     */
    protected static final class Node<E> {
        E item;
        Node<E> left, right;
        int height = 1;

        Node(E item) { this.item = item; }
    }

    private final Comparator<? super E> cmp;
    private Node<E> root;
    private int size;

    /**
     * Cria uma árvore vazia ordenada pelo comparador dado.
     *
     * @param cmp ordem total dos elementos; dois elementos que comparem como 0 são o mesmo
     */
    public BinarySearchTree(Comparator<? super E> cmp) { this.cmp = Objects.requireNonNull(cmp); }

    /**
     * Cria uma árvore vazia pela ordem natural dos elementos.
     *
     * @param <T> tipo dos elementos, que têm de ser comparáveis entre si
     * @return a nova árvore
     */
    public static <T extends Comparable<? super T>> BinarySearchTree<T> natural() {
        return new BinarySearchTree<>(Comparator.<T>naturalOrder());
    }

    /**
     * Ponto de extensão: chamado em cada nó do caminho alterado por uma inserção ou remoção, de
     * baixo para cima, já com a altura actualizada. A árvore simples não faz nada.
     *
     * @param n raiz de uma subárvore que acabou de mudar
     * @return a raiz dessa subárvore depois de reequilibrada
     */
    protected Node<E> rebalance(Node<E> n) { return n; }

    /**
     * Altura de uma subárvore, tratando {@code null} como árvore vazia.
     *
     * @param n raiz da subárvore, ou {@code null}
     * @return a altura guardada no nó, ou 0
     */
    protected static int height(Node<?> n) { return n == null ? 0 : n.height; }

    /**
     * Recalcula a altura de um nó a partir das alturas dos filhos.
     *
     * @param n nó a actualizar
     */
    protected static void update(Node<?> n) { n.height = 1 + Math.max(height(n.left), height(n.right)); }

    // ----- Container -----

    @Override public int size() { return size; }

    @Override public void clear() { root = null; size = 0; }

    /** Percorre por ordem crescente, sobre uma cópia tirada no momento da chamada. */
    @Override public Iterator<E> iterator() { return inOrder().iterator(); }

    // ----- alteração -----

    /** O(altura). */
    @Override public boolean insert(E e) {
        if (find(Objects.requireNonNull(e, "elemento nulo")) != null) return false;
        root = insert(root, e);
        size++;
        return true;
    }

    /** O(altura). */
    @Override public boolean remove(E e) {
        if (e == null || find(e) == null) return false;
        root = delete(root, e);
        size--;
        return true;
    }

    /** O(altura). */
    @Override public E removeMin() { E m = min(); remove(m); return m; }

    /** O(altura). */
    @Override public E removeMax() { E m = max(); remove(m); return m; }

    // ----- pesquisa -----

    /** O(altura). Um objecto de tipo incompatível com o comparador dá {@code ClassCastException}. */
    @Override public boolean contains(Object o) {
        @SuppressWarnings("unchecked") E e = (E) o; // como em TreeSet: o comparador é quem valida o tipo
        return o != null && find(e) != null;
    }

    @Override public E min() { return leftmost(nonEmptyRoot()).item; }

    @Override public E max() {
        Node<E> n = nonEmptyRoot();
        while (n.right != null) n = n.right;
        return n.item;
    }

    @Override public E floor(E e) { return neighbor(e, false, false); }
    @Override public E ceiling(E e) { return neighbor(e, true, false); }
    @Override public E predecessor(E e) { return neighbor(e, false, true); }
    @Override public E successor(E e) { return neighbor(e, true, true); }

    // ----- forma da árvore -----

    @Override public E root() { return nonEmptyRoot().item; }

    /** O(1): a altura está guardada em cada nó. */
    @Override public int height() { return height(root); }

    @Override public int depth(E e) {
        int d = 0;
        for (Node<E> n = root; n != null; d++) {
            int c = cmp.compare(e, n.item);
            if (c == 0) return d;
            n = c < 0 ? n.left : n.right;
        }
        return -1;
    }

    /** O(n). */
    @Override public int leafCount() {
        int[] leaves = {0}; // array de 1 posição: uma lambda só pode capturar variáveis efectivamente finais
        forEachNode(n -> { if (n.left == null && n.right == null) leaves[0]++; });
        return leaves[0];
    }

    /** O(n). */
    @Override public boolean isBalanced() {
        boolean[] ok = {true};
        forEachNode(n -> { if (Math.abs(height(n.left) - height(n.right)) > 1) ok[0] = false; });
        return ok[0];
    }

    /** O(altura): desce enquanto os dois elementos estiverem do mesmo lado; o nó onde se separam é a resposta. */
    @Override public E lowestCommonAncestor(E a, E b) {
        if (find(a) == null || find(b) == null) throw new NoSuchElementException("elemento inexistente na árvore");
        Node<E> n = root;
        for (;;) {
            int ca = cmp.compare(a, n.item), cb = cmp.compare(b, n.item);
            if (ca < 0 && cb < 0) n = n.left;
            else if (ca > 0 && cb > 0) n = n.right;
            else return n.item;
        }
    }

    // ----- percursos (todos iterativos: não dependem da profundidade da pilha da JVM) -----

    @Override public ListADT<E> inOrder() {
        ListADT<E> out = new DynamicArrayList<>(size);
        StackADT<Node<E>> stack = new ArrayStack<>();
        Node<E> n = root;
        while (n != null || !stack.isEmpty()) {
            for (; n != null; n = n.left) stack.push(n); // desce tudo à esquerda
            n = stack.pop();
            out.add(n.item);
            n = n.right;
        }
        return out;
    }

    @Override public ListADT<E> preOrder() {
        ListADT<E> out = new DynamicArrayList<>(size);
        forEachNode(n -> out.add(n.item));
        return out;
    }

    /** Pós-ordem é o inverso de "nó, direita, esquerda": faz-se essa pré-ordem espelhada e inverte-se. */
    @Override public ListADT<E> postOrder() {
        ListADT<E> out = new DynamicArrayList<>(size);
        StackADT<Node<E>> stack = new ArrayStack<>();
        if (root != null) stack.push(root);
        while (!stack.isEmpty()) {
            Node<E> n = stack.pop();
            out.add(n.item);
            if (n.left != null) stack.push(n.left);
            if (n.right != null) stack.push(n.right);
        }
        Algorithms.reverse(out);
        return out;
    }

    @Override public ListADT<E> levelOrder() {
        ListADT<E> out = new DynamicArrayList<>(size);
        QueueADT<Node<E>> queue = new RingQueue<>();
        if (root != null) queue.enqueue(root);
        while (!queue.isEmpty()) {
            Node<E> n = queue.dequeue();
            out.add(n.item);
            if (n.left != null) queue.enqueue(n.left);
            if (n.right != null) queue.enqueue(n.right);
        }
        return out;
    }

    /** Desenha a árvore deitada (a raiz à esquerda, o ramo direito em cima); útil para depurar. */
    @Override public String toString() {
        var sb = new StringBuilder();
        print(root, 0, sb);
        return sb.toString();
    }

    // ----- auxiliares -----

    private Node<E> nonEmptyRoot() {
        if (root == null) throw new NoSuchElementException("árvore vazia");
        return root;
    }

    private Node<E> find(E e) {
        Node<E> n = root;
        while (n != null) {
            int c = cmp.compare(e, n.item);
            if (c == 0) return n;
            n = c < 0 ? n.left : n.right;
        }
        return null;
    }

    private Node<E> leftmost(Node<E> n) {
        while (n.left != null) n = n.left;
        return n;
    }

    /** Desce lembrando o melhor candidato. {@code up}: procurar acima de {@code e}; {@code strict}: excluir o próprio. */
    private E neighbor(E e, boolean up, boolean strict) {
        E best = null;
        for (Node<E> n = root; n != null; ) {
            int c = cmp.compare(e, n.item);
            if (c == 0 && !strict) return n.item;
            if (up ? c < 0 : c > 0) best = n.item;
            n = (up ? c < 0 : c <= 0) ? n.left : n.right;
        }
        return best;
    }

    /** Visita todos os nós em pré-ordem, com uma pilha explícita. */
    private void forEachNode(Consumer<? super Node<E>> visit) {
        StackADT<Node<E>> stack = new ArrayStack<>();
        if (root != null) stack.push(root);
        while (!stack.isEmpty()) {
            Node<E> n = stack.pop();
            visit.accept(n);
            if (n.right != null) stack.push(n.right); // a direita primeiro, para a esquerda sair primeiro
            if (n.left != null) stack.push(n.left);
        }
    }

    private Node<E> insert(Node<E> n, E e) {
        if (n == null) return new Node<>(e);
        if (cmp.compare(e, n.item) < 0) n.left = insert(n.left, e);
        else n.right = insert(n.right, e);
        return fix(n);
    }

    private Node<E> delete(Node<E> n, E e) {
        int c = cmp.compare(e, n.item);
        if (c < 0) n.left = delete(n.left, e);
        else if (c > 0) n.right = delete(n.right, e);
        else {
            if (n.left == null) return n.right;   // zero ou um filho: o filho sobe
            if (n.right == null) return n.left;
            n.item = leftmost(n.right).item;      // dois filhos: copiar o sucessor...
            n.right = delete(n.right, n.item);    // ...e apagá-lo na subárvore direita
        }
        return fix(n);
    }

    private Node<E> fix(Node<E> n) {
        update(n);
        return rebalance(n);
    }

    private void print(Node<E> n, int depth, StringBuilder sb) {
        if (n == null) return;
        print(n.right, depth + 1, sb);
        sb.append("    ".repeat(depth)).append(n.item).append('\n');
        print(n.left, depth + 1, sb);
    }
}
// <<<
