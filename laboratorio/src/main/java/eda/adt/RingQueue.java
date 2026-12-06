package eda.adt;

import java.util.Iterator;
import java.util.NoSuchElementException;

// >>> adt.RingQueue
/**
 * Fila sobre um array circular: {@code head} aponta para a frente e os índices dão a volta com
 * uma máscara de bits, porque a capacidade é sempre potência de 2.
 *
 * <p>{@code enqueue} é O(1) amortizado (duplica quando enche) e {@code dequeue} é O(1), sem
 * deslocar elementos. É a mesma ideia de {@code java.util.ArrayDeque}.
 *
 * @param <E> tipo dos elementos
 */
public final class RingQueue<E> implements QueueADT<E> {
    private Object[] data = new Object[8];
    private int head; // índice do elemento da frente
    private int size;

    /** Cria uma fila vazia. */
    public RingQueue() {}

    @Override public int size() { return size; }

    @Override public void clear() { data = new Object[8]; head = 0; size = 0; }

    /** O(1) amortizado. */
    @Override public void enqueue(E e) {
        if (size == data.length) grow();
        data[(head + size++) & (data.length - 1)] = e;
    }

    /** O(1). */
    @Override public E dequeue() {
        E e = front();
        data[head] = null; // liberta a referência
        head = (head + 1) & (data.length - 1);
        size--;
        return e;
    }

    /** O(1). */
    @Override public E front() {
        if (size == 0) throw new NoSuchElementException("fila vazia");
        return elementAt(head);
    }

    /** O(1). */
    @Override public E back() {
        if (size == 0) throw new NoSuchElementException("fila vazia");
        return elementAt((head + size - 1) & (data.length - 1));
    }

    @Override public Iterator<E> iterator() {
        return new Iterator<>() {
            private int i;

            @Override public boolean hasNext() { return i < size; }

            @Override public E next() {
                if (i >= size) throw new NoSuchElementException();
                return elementAt((head + i++) & (data.length - 1));
            }
        };
    }

    @SuppressWarnings("unchecked") // seguro: só enqueue escreve no array
    private E elementAt(int i) { return (E) data[i]; }

    /** Duplica a capacidade e "desenrola" o anel para o início do novo array. */
    private void grow() {
        Object[] bigger = new Object[data.length << 1];
        for (int i = 0; i < size; i++) bigger[i] = data[(head + i) & (data.length - 1)];
        data = bigger;
        head = 0;
    }
}
// <<<
