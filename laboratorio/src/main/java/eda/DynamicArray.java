package eda;

import java.util.Arrays;
import java.util.Iterator;
import java.util.NoSuchElementException;
import java.util.Objects;

/** Array dinâmico: o mesmo contrato que ArrayList, sem as partes que distraem. */
public final class DynamicArray<T> implements Iterable<T> {
    private Object[] data = new Object[4];
    private int size;

    // >>> DynamicArray.add
    public void add(T x) {
        if (size == data.length) {
            // crescimento geométrico (~1,5x): a soma das cópias é O(n) => add é O(1) amortizado
            data = Arrays.copyOf(data, size + (size >> 1) + 1);
        }
        data[size++] = x;
    }
    // <<<

    @SuppressWarnings("unchecked")
    public T get(int i) {
        Objects.checkIndex(i, size);
        return (T) data[i];
    }

    // >>> DynamicArray.removeAt
    @SuppressWarnings("unchecked")
    public T removeAt(int i) {
        Objects.checkIndex(i, size);
        T old = (T) data[i];
        System.arraycopy(data, i + 1, data, i, size - i - 1); // O(n - i)
        data[--size] = null; // não reter referência: evita fuga de memória
        return old;
    }
    // <<<

    public int size() { return size; }

    @Override
    @SuppressWarnings("unchecked")
    public Iterator<T> iterator() {
        return new Iterator<>() {
            int i;
            public boolean hasNext() { return i < size; }
            public T next() {
                if (!hasNext()) throw new NoSuchElementException();
                return (T) data[i++];
            }
        };
    }
}
