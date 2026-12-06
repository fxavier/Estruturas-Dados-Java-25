package eda.adt;

import java.util.Comparator;

// >>> adt.AvlTree
/**
 * Árvore AVL: uma {@link BinarySearchTree} que se reequilibra depois de cada alteração, mantendo
 * em todos os nós uma diferença de alturas de no máximo 1 entre as duas subárvores.
 *
 * <p>Isso garante altura inferior a 1,45 · log₂(n + 2), e portanto inserção, remoção e pesquisa
 * em O(log n) no pior caso, mesmo com elementos inseridos já ordenados. Tudo o resto (pesquisa,
 * percursos, vizinhança) é herdado sem alterações: esta classe só redefine
 * {@link #rebalance(Node)}.
 *
 * @param <E> tipo dos elementos
 */
public final class AvlTree<E> extends BinarySearchTree<E> {

    /**
     * Cria uma árvore AVL vazia ordenada pelo comparador dado.
     *
     * @param cmp ordem total dos elementos
     */
    public AvlTree(Comparator<? super E> cmp) { super(cmp); }

    /**
     * Cria uma árvore AVL vazia pela ordem natural dos elementos.
     *
     * @param <T> tipo dos elementos, que têm de ser comparáveis entre si
     * @return a nova árvore
     */
    public static <T extends Comparable<? super T>> AvlTree<T> natural() {
        return new AvlTree<>(Comparator.<T>naturalOrder());
    }

    /**
     * Repõe a invariante AVL num nó. Há quatro casos, resolvidos com uma ou duas rotações:
     * esquerda-esquerda, esquerda-direita, direita-direita e direita-esquerda.
     *
     * @param n raiz de uma subárvore que acabou de mudar, com a altura já actualizada
     * @return a nova raiz dessa subárvore
     */
    @Override protected Node<E> rebalance(Node<E> n) {
        int balance = height(n.left) - height(n.right);
        if (balance > 1) {                                             // pesa para a esquerda
            if (height(n.left.left) < height(n.left.right)) n.left = rotateLeft(n.left);    // esquerda-direita
            return rotateRight(n);
        }
        if (balance < -1) {                                            // pesa para a direita
            if (height(n.right.right) < height(n.right.left)) n.right = rotateRight(n.right); // direita-esquerda
            return rotateLeft(n);
        }
        return n;
    }

    /** O filho esquerdo sobe e {@code y} passa a ser o seu filho direito. A ordem em-ordem não muda. */
    private Node<E> rotateRight(Node<E> y) {
        Node<E> x = y.left;
        y.left = x.right;
        x.right = y;
        update(y); // primeiro o que desceu, depois o que subiu
        update(x);
        return x;
    }

    /** Simétrica de {@link #rotateRight(Node)}. */
    private Node<E> rotateLeft(Node<E> x) {
        Node<E> y = x.right;
        x.right = y.left;
        y.left = x;
        update(x);
        update(y);
        return y;
    }
}
// <<<
