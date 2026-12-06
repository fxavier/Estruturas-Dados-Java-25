package eda.adt;

import java.util.Arrays;
import java.util.ConcurrentModificationException;
import java.util.Iterator;
import java.util.NoSuchElementException;
import java.util.Objects;
import java.util.function.Predicate;

// >>> adt.DynamicArrayList
/**
 * Lista sobre um array que cresce 1,5 vezes quando enche (o mesmo esquema de {@code java.util.ArrayList}).
 *
 * <p>Acesso por índice em O(1); {@code add} no fim em O(1) amortizado; inserir ou remover no meio
 * em O(n), porque desloca elementos. Aceita {@code null}. Não é thread-safe.
 *
 * @param <E> tipo dos elementos
 */
public final class DynamicArrayList<E> implements ListADT<E> {
    private static final int DEFAULT_CAPACITY = 10;
    private Object[] data; // não existe "new E[]": o tipo E é apagado em tempo de execução
    private int size;
    private int modCount;  // conta alterações estruturais, para os iteradores falharem cedo

    /** Cria uma lista vazia com capacidade inicial 10. */
    public DynamicArrayList() { this(DEFAULT_CAPACITY); }

    /**
     * Cria uma lista vazia com a capacidade indicada.
     *
     * @param capacity capacidade inicial; evita redimensionamentos quando o tamanho final é conhecido
     * @throws IllegalArgumentException se {@code capacity < 0}
     */
    public DynamicArrayList(int capacity) {
        if (capacity < 0) throw new IllegalArgumentException("capacidade negativa: " + capacity);
        data = new Object[capacity];
    }

    /**
     * Cria uma lista com os elementos dados, pela mesma ordem.
     *
     * @param items elementos iniciais
     * @param <T>   tipo dos elementos
     * @return a nova lista
     */
    @SafeVarargs
    public static <T> DynamicArrayList<T> of(T... items) {
        var list = new DynamicArrayList<T>(items.length);
        for (T t : items) list.add(t);
        return list;
    }

    @Override public int size() { return size; }

    /** O(n): anula as referências para o GC poder recolher os elementos. */
    @Override public void clear() { Arrays.fill(data, 0, size, null); size = 0; modCount++; }

    /** O(1) amortizado. */
    @Override public void add(E e) { ensureCapacity(size + 1); data[size++] = e; modCount++; }

    /** O(n - index): desloca a cauda uma posição. */
    @Override public void add(int index, E e) {
        Objects.checkIndex(index, size + 1);
        ensureCapacity(size + 1);
        System.arraycopy(data, index, data, index + 1, size - index);
        data[index] = e; size++; modCount++;
    }

    /** O(1). */
    @Override public E get(int index) { return elementAt(Objects.checkIndex(index, size)); }

    /** O(1). */
    @Override public E set(int index, E e) {
        E old = elementAt(Objects.checkIndex(index, size));
        data[index] = e;
        return old;
    }

    /** O(n - index). */
    @Override public E removeAt(int index) {
        E old = elementAt(Objects.checkIndex(index, size));
        System.arraycopy(data, index + 1, data, index, size - index - 1);
        data[--size] = null; // sem isto, o array manteria vivo um objecto já removido
        modCount++;
        return old;
    }

    /** O(n). */
    @Override public boolean remove(Object o) {
        int i = indexOf(o);
        if (i < 0) return false;
        removeAt(i);
        return true;
    }

    /** O(n). */
    @Override public int indexOf(Object o) {
        for (int i = 0; i < size; i++) if (Objects.equals(data[i], o)) return i;
        return -1;
    }

    /** O(n): compacta os elementos que ficam numa única passagem, em vez de um {@code removeAt} por elemento. */
    @Override public boolean removeIf(Predicate<? super E> filter) {
        int kept = 0;
        for (int i = 0; i < size; i++) if (!filter.test(elementAt(i))) data[kept++] = data[i];
        if (kept == size) return false;
        Arrays.fill(data, kept, size, null);
        size = kept; modCount++;
        return true;
    }

    /** Reduz o array ao tamanho actual; útil depois de a lista deixar de crescer. */
    public void trimToSize() { if (data.length > size) data = Arrays.copyOf(data, size); }

    @Override public Iterator<E> iterator() {
        return new Iterator<>() {
            private int next;
            private final int expected = modCount;

            @Override public boolean hasNext() { return next < size; }

            @Override public E next() {
                if (expected != modCount) throw new ConcurrentModificationException();
                if (next >= size) throw new NoSuchElementException();
                return elementAt(next++);
            }
        };
    }

    @Override public String toString() {
        var sb = new StringBuilder("[");
        for (int i = 0; i < size; i++) sb.append(i == 0 ? "" : ", ").append(data[i]);
        return sb.append(']').toString();
    }

    @SuppressWarnings("unchecked") // seguro: só add/set escrevem no array, e ambos exigem um E
    private E elementAt(int i) { return (E) data[i]; }

    private void ensureCapacity(int min) {
        if (min > data.length) data = Arrays.copyOf(data, Math.max(min, data.length + (data.length >> 1)));
    }
}
// <<<
