package eda.adt;
import java.util.NoSuchElementException;
import java.util.Objects;
import java.util.function.Predicate;

// >>> adt.ListADT
/**
 * Lista: sequência ordenada por posição, com índices de {@code 0} a {@code size() - 1}.
 *
 * @param <E> tipo dos elementos
 */
public interface ListADT<E> extends Container<E> {

    /**
     * Acrescenta um elemento no fim da lista.
     *
     * @param e elemento a acrescentar
     */
    void add(E e);

    /**
     * Insere um elemento na posição indicada, deslocando os seguintes uma posição para a direita.
     *
     * @param index posição de inserção, entre {@code 0} e {@code size()} inclusive
     * @param e     elemento a inserir
     * @throws IndexOutOfBoundsException se {@code index < 0 || index > size()}
     */
    void add(int index, E e);

    /**
     * Devolve o elemento na posição indicada.
     *
     * @param index posição, entre {@code 0} e {@code size() - 1}
     * @return o elemento nessa posição
     * @throws IndexOutOfBoundsException se o índice for inválido
     */
    E get(int index);

    /**
     * Substitui o elemento na posição indicada.
     *
     * @param index posição, entre {@code 0} e {@code size() - 1}
     * @param e     novo elemento
     * @return o elemento que lá estava
     * @throws IndexOutOfBoundsException se o índice for inválido
     */
    E set(int index, E e);

    /**
     * Remove o elemento na posição indicada, deslocando os seguintes para a esquerda.
     *
     * <p>Chama-se {@code removeAt} e não {@code remove(int)} para evitar a ambiguidade clássica de
     * {@code java.util.List<Integer>}, em que {@code remove(1)} remove a posição 1 e não o valor 1.
     *
     * @param index posição, entre {@code 0} e {@code size() - 1}
     * @return o elemento removido
     * @throws IndexOutOfBoundsException se o índice for inválido
     */
    E removeAt(int index);

    /**
     * Remove a primeira ocorrência de um elemento igual a {@code o}.
     *
     * @param o elemento a remover; pode ser {@code null}
     * @return {@code true} se a lista foi alterada
     */
    boolean remove(Object o);

    /**
     * Devolve a posição da primeira ocorrência de {@code o}.
     *
     * @param o elemento a procurar; pode ser {@code null}
     * @return o índice, ou {@code -1} se não existir
     */
    int indexOf(Object o);

    /**
     * Acrescenta no fim todos os elementos de outra colecção, pela ordem de iteração.
     *
     * <p>O parâmetro é {@code Iterable<? extends E>} (produtor): uma {@code ListADT<Number>} aceita
     * assim uma {@code ListADT<Integer>}.
     *
     * @param src origem dos elementos
     */
    default void addAll(Iterable<? extends E> src) {
        for (E e : src) add(e);
    }

    /**
     * Devolve o primeiro elemento.
     *
     * @return o elemento na posição 0
     * @throws NoSuchElementException se a lista estiver vazia
     */
    default E getFirst() {
        if (isEmpty()) throw new NoSuchElementException("lista vazia");
        return get(0);
    }

    /**
     * Devolve o último elemento.
     *
     * @return o elemento na posição {@code size() - 1}
     * @throws NoSuchElementException se a lista estiver vazia
     */
    default E getLast() {
        if (isEmpty()) throw new NoSuchElementException("lista vazia");
        return get(size() - 1);
    }

    /**
     * Devolve a posição da última ocorrência de {@code o}. O(n).
     *
     * @param o elemento a procurar; pode ser {@code null}
     * @return o índice, ou {@code -1} se não existir
     */
    default int lastIndexOf(Object o) {
        int last = -1, i = 0;
        for (E e : this) { if (Objects.equals(e, o)) last = i; i++; }
        return last;
    }

    /**
     * Remove todos os elementos que satisfazem a condição.
     *
     * <p>Esta versão por omissão só usa {@code get} e {@code removeAt} e pode custar O(n²); as
     * duas implementações do pacote redefinem-na em O(n).
     *
     * @param filter condição que decide se um elemento sai
     * @return {@code true} se a lista foi alterada
     */
    default boolean removeIf(Predicate<? super E> filter) {
        boolean changed = false;
        for (int i = size() - 1; i >= 0; i--) if (filter.test(get(i))) { removeAt(i); changed = true; }
        return changed;
    }

    /**
     * Devolve uma cópia do troço {@code [from, to)}. Alterar a cópia não altera esta lista.
     *
     * @param from primeira posição incluída
     * @param to   primeira posição excluída
     * @return lista nova com {@code to - from} elementos
     * @throws IndexOutOfBoundsException se {@code from < 0}, {@code to > size()} ou {@code from > to}
     */
    default ListADT<E> subList(int from, int to) {
        Objects.checkFromToIndex(from, to, size());
        ListADT<E> out = new DynamicArrayList<>(to - from);
        int i = 0;
        for (E e : this) { if (i >= to) break; if (i++ >= from) out.add(e); }
        return out;
    }
}
// <<<
