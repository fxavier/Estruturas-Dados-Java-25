package eda.adt;

import java.util.Comparator;
import java.util.Iterator;
import java.util.NoSuchElementException;
import java.util.Objects;

// >>> adt.BinaryHeap
/**
 * Heap binário guardado num array: os filhos do índice {@code i} estão em {@code 2i + 1} e
 * {@code 2i + 2}, e cada pai é menor ou igual aos filhos segundo o comparador.
 *
 * <p>{@code peek} é O(1); {@code offer} e {@code poll} são O(log n). A ordem é dada por um
 * {@code Comparator<? super E>} (consumidor): um heap de {@code Integer} aceita um comparador
 * de {@code Number}.
 *
 * @param <E> tipo dos elementos
 */
public final class BinaryHeap<E> implements PriorityQueueADT<E> {
    private final DynamicArrayList<E> items = new DynamicArrayList<>();
    private final Comparator<? super E> cmp;

    /**
     * Cria um heap vazio ordenado pelo comparador dado: sai primeiro o menor segundo ele.
     *
     * @param cmp ordem de prioridade
     */
    public BinaryHeap(Comparator<? super E> cmp) { this.cmp = Objects.requireNonNull(cmp); }

    /**
     * Cria um min-heap pela ordem natural dos elementos.
     *
     * <p>O limite {@code T extends Comparable<? super T>} garante em tempo de compilação que os
     * elementos se sabem comparar entre si.
     *
     * @param <T> tipo dos elementos
     * @return heap vazio em que sai primeiro o menor
     */
    public static <T extends Comparable<? super T>> BinaryHeap<T> minHeap() {
        return new BinaryHeap<>(Comparator.<T>naturalOrder());
    }

    /**
     * Cria um max-heap pela ordem natural dos elementos.
     *
     * @param <T> tipo dos elementos
     * @return heap vazio em que sai primeiro o maior
     */
    public static <T extends Comparable<? super T>> BinaryHeap<T> maxHeap() {
        return new BinaryHeap<>(Comparator.<T>reverseOrder());
    }

    /**
     * Constrói um heap com todos os elementos de {@code src} em O(n), em vez dos O(n log n) de
     * inserir um a um: copia tudo e faz sift-down a partir do último nó com filhos.
     *
     * @param src elementos iniciais
     * @param cmp ordem de prioridade
     * @param <T> tipo dos elementos
     * @return o novo heap
     */
    public static <T> BinaryHeap<T> heapify(Iterable<? extends T> src, Comparator<? super T> cmp) {
        var heap = new BinaryHeap<T>(cmp);
        heap.items.addAll(src);
        for (int i = heap.size() / 2 - 1; i >= 0; i--) heap.siftDown(i);
        return heap;
    }

    @Override public int size() { return items.size(); }
    @Override public void clear() { items.clear(); }

    /** O(log n): acrescenta no fim e sobe enquanto for menor que o pai. */
    @Override public void offer(E e) {
        items.add(Objects.requireNonNull(e, "elemento nulo"));
        siftUp(items.size() - 1);
    }

    /** O(log n): troca a raiz com o último, remove-o e desce a nova raiz. */
    @Override public E poll() {
        E top = peek();
        E last = items.removeAt(items.size() - 1);
        if (!items.isEmpty()) { items.set(0, last); siftDown(0); }
        return top;
    }

    /** O(1). */
    @Override public E peek() {
        if (items.isEmpty()) throw new NoSuchElementException("fila de prioridade vazia");
        return items.get(0);
    }

    /** Percorre pela ordem do array interno, que não é a ordem de prioridade. */
    @Override public Iterator<E> iterator() { return items.iterator(); }

    private void siftUp(int i) {
        E e = items.get(i);
        while (i > 0) {
            int parent = (i - 1) >>> 1;
            if (cmp.compare(e, items.get(parent)) >= 0) break;
            items.set(i, items.get(parent)); // desce o pai; "e" só é escrito uma vez, no fim
            i = parent;
        }
        items.set(i, e);
    }

    private void siftDown(int i) {
        E e = items.get(i);
        int n = items.size();
        while (2 * i + 1 < n) {
            int child = 2 * i + 1;
            if (child + 1 < n && cmp.compare(items.get(child + 1), items.get(child)) < 0) child++; // o menor filho
            if (cmp.compare(e, items.get(child)) <= 0) break;
            items.set(i, items.get(child));
            i = child;
        }
        items.set(i, e);
    }
}
// <<<
