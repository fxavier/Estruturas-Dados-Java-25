package eda.adt;

import java.util.Iterator;
import java.util.NoSuchElementException;

// >>> adt.ArrayStack
/**
 * Pilha sobre um {@link DynamicArrayList}: o topo é o fim do array, por isso {@code push} e
 * {@code pop} são O(1) amortizado e os elementos ficam contíguos em memória.
 *
 * <p>É composição e não herança: a pilha <em>tem</em> uma lista mas não <em>é</em> uma lista, e
 * assim não expõe {@code add(int, E)} nem {@code removeAt}, que quebrariam a disciplina LIFO
 * (o erro de desenho de {@code java.util.Stack}).
 *
 * @param <E> tipo dos elementos
 */
public final class ArrayStack<E> implements StackADT<E> {
    private final DynamicArrayList<E> items = new DynamicArrayList<>();

    /** Cria uma pilha vazia. */
    public ArrayStack() {}

    @Override public int size() { return items.size(); }
    @Override public void clear() { items.clear(); }

    /** O(1) amortizado. */
    @Override public void push(E e) { items.add(e); }

    /** O(1). */
    @Override public E pop() {
        if (isEmpty()) throw new NoSuchElementException("pilha vazia");
        return items.removeAt(items.size() - 1);
    }

    /** O(1). */
    @Override public E peek() {
        if (isEmpty()) throw new NoSuchElementException("pilha vazia");
        return items.get(items.size() - 1);
    }

    @Override public Iterator<E> iterator() {
        return new Iterator<>() {
            private int next = items.size() - 1; // do topo para a base

            @Override public boolean hasNext() { return next >= 0; }

            @Override public E next() {
                if (next < 0) throw new NoSuchElementException();
                return items.get(next--);
            }
        };
    }
}
// <<<
